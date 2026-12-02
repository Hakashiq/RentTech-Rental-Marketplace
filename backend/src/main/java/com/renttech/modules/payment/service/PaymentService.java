package com.renttech.modules.payment.service;

import com.renttech.exception.InvalidBookingException;
import com.renttech.exception.ResourceNotFoundException;
import com.renttech.exception.UnauthorizedBookingAccessException;
import com.renttech.exception.UnauthorizedKYCAccessException;
import com.renttech.modules.booking.entity.Booking;
import com.renttech.modules.booking.entity.BookingStatus;
import com.renttech.modules.booking.repository.BookingRepository;
import com.renttech.modules.notification.entity.NotificationType;
import com.renttech.modules.notification.service.NotificationService;
import com.renttech.modules.payment.dto.InvoiceResponse;
import com.renttech.modules.payment.dto.PaymentRequest;
import com.renttech.modules.payment.dto.PaymentResponse;
import com.renttech.modules.payment.entity.Payment;
import com.renttech.modules.payment.entity.PaymentStatus;
import com.renttech.modules.payment.mapper.PaymentMapper;
import com.renttech.modules.payment.repository.PaymentRepository;
import com.renttech.modules.user.entity.User;
import com.renttech.modules.user.repository.UserRepository;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@Service
public class PaymentService {

    private static final Logger logger = LoggerFactory.getLogger(PaymentService.class);

    private final PaymentRepository paymentRepository;
    private final BookingRepository bookingRepository;
    private final UserRepository userRepository;
    private final PaymentMapper paymentMapper;
    private final NotificationService notificationService;

    public PaymentService(PaymentRepository paymentRepository,
                          BookingRepository bookingRepository,
                          UserRepository userRepository,
                          PaymentMapper paymentMapper,
                          NotificationService notificationService) {
        this.paymentRepository = paymentRepository;
        this.bookingRepository = bookingRepository;
        this.userRepository = userRepository;
        this.paymentMapper = paymentMapper;
        this.notificationService = notificationService;
    }

    @Transactional
    public PaymentResponse initiatePayment(PaymentRequest request, String renterEmail) {
        Booking booking = bookingRepository.findById(request.getBookingId())
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found with ID: " + request.getBookingId()));

        // Verification 1: Only the renter can initiate payment
        if (!booking.getRenter().getEmail().equals(renterEmail)) {
            throw new AccessDeniedException("You are not authorized to pay for this booking request");
        }

        if (!booking.getRenter().isKycVerified()) {
            throw new UnauthorizedKYCAccessException("Identity verification is required before you can make a payment.");
        }

        // Verification 2: Booking must be in ACCEPTED status (or retry if PAYMENT_PENDING)
        if (booking.getBookingStatus() != BookingStatus.ACCEPTED && booking.getBookingStatus() != BookingStatus.PAYMENT_PENDING) {
            throw new InvalidBookingException("Only accepted booking requests can be paid");
        }

        // Verification 3: Check existing payment record for this booking
        Payment existingPayment = paymentRepository.findFirstByBookingIdOrderByCreatedAtDesc(booking.getId()).orElse(null);
        if (existingPayment != null &&
                (existingPayment.getPaymentStatus() == PaymentStatus.SUCCESS || existingPayment.getPaymentStatus() == PaymentStatus.REFUNDED)) {
            throw new InvalidBookingException("This booking has already been paid successfully");
        }

        // Generate Transaction Ref and Invoice Number
        String dateStr = LocalDate.now().toString().replace("-", "");
        String txRef = "RTX-" + dateStr + "-" + String.format("%06d", (int) (Math.random() * 1000000));
        String invNum = "INV-" + dateStr + "-" + String.format("%06d", (int) (Math.random() * 1000000));

        // Reuse existing FAILED/PENDING payment row so each booking has at most one Payment row
        Payment payment;
        if (existingPayment != null) {
            payment = existingPayment;
            payment.setAmount(booking.getTotalPrice());
            payment.setSecurityDeposit(booking.getEquipment().getSecurityDeposit());
            payment.setPaymentStatus(PaymentStatus.PENDING);
            payment.setPaymentMethod(request.getPaymentMethod());
            payment.setTransactionReference(txRef);
        } else {
            payment = new Payment(
                    booking,
                    booking.getRenter(),
                    booking.getTotalPrice(),
                    booking.getEquipment().getSecurityDeposit(),
                    PaymentStatus.PENDING,
                    request.getPaymentMethod(),
                    txRef,
                    invNum
            );
        }

        // Transition booking to PAYMENT_PENDING
        booking.setBookingStatus(BookingStatus.PAYMENT_PENDING);
        bookingRepository.save(booking);

        // Notify Renter: Payment Initiated
        notificationService.createNotification(
                booking.getRenter(),
                "Payment Transaction Initiated",
                "Your payment transaction " + txRef + " for booking #" + booking.getId() + " is initiated.",
                NotificationType.SYSTEM
        );

        // Process Simulation
        if ("SUCCESS".equalsIgnoreCase(request.getSimulateStatus())) {
            payment.setPaymentStatus(PaymentStatus.SUCCESS);
            payment.setCompletedAt(LocalDateTime.now());
            booking.setBookingStatus(BookingStatus.CONFIRMED);
            bookingRepository.save(booking);

            // Notify Renter: Payment Success
            notificationService.createNotification(
                    booking.getRenter(),
                    "Payment Successful",
                    "Your payment of ₹" + payment.getAmount().add(payment.getSecurityDeposit()) + " was successful. Your booking #" + booking.getId() + " is now CONFIRMED.",
                    NotificationType.PAYMENT_SUCCESS
            );
        } else {
            payment.setPaymentStatus(PaymentStatus.FAILED);
            booking.setBookingStatus(BookingStatus.ACCEPTED); // Revert back to ACCEPTED so renter can retry
            bookingRepository.save(booking);

            // Notify Renter: Payment Failed
            notificationService.createNotification(
                    booking.getRenter(),
                    "Payment Failed",
                    "Your payment transaction " + txRef + " for booking #" + booking.getId() + " failed. You can retry the payment from My Bookings dashboard.",
                    NotificationType.SYSTEM
            );
        }

        Payment saved = paymentRepository.save(payment);
        
        // Repeated failures check
        if (saved.getPaymentStatus() == PaymentStatus.FAILED) {
            long failedCount = paymentRepository.countByPayerIdAndPaymentStatus(booking.getRenter().getId(), PaymentStatus.FAILED);
            if (failedCount > 3) {
                notificationService.createNotification(
                        booking.getRenter(),
                        "Repeated Failed Payments Alert",
                        "User " + booking.getRenter().getFullName() + " has triggered multiple failed payment transaction attempts (" + failedCount + " failures)",
                        NotificationType.FAILED_PAYMENTS
                );
            }
        }

        logger.info("Payment transaction {} initiated for booking ID {}. Outcome Status: {}", saved.getTransactionReference(), booking.getId(), saved.getPaymentStatus());
        return paymentMapper.mapToResponse(saved);
    }

    @Transactional
    public PaymentResponse retryPayment(Long paymentId, String simulateStatus, String renterEmail) {
        Payment payment = paymentRepository.findById(paymentId)
                .orElseThrow(() -> new ResourceNotFoundException("Payment record not found with ID: " + paymentId));

        Booking booking = payment.getBooking();

        // Verification 1: Only the renter can retry payment
        if (!payment.getPayer().getEmail().equals(renterEmail)) {
            throw new AccessDeniedException("You are not authorized to retry this payment transaction");
        }

        // Verification 2: Check if payment status is FAILED. Reject retries for other states.
        if (payment.getPaymentStatus() != PaymentStatus.FAILED) {
            throw new InvalidBookingException("Only failed payment transactions can be retried. Current status is: " + payment.getPaymentStatus());
        }

        // Notify Renter: Payment Initiated
        notificationService.createNotification(
                booking.getRenter(),
                "Payment Transaction Initiated",
                "Your payment transaction retry " + payment.getTransactionReference() + " for booking #" + booking.getId() + " is initiated.",
                NotificationType.SYSTEM
        );

        // Process Simulation
        if ("SUCCESS".equalsIgnoreCase(simulateStatus)) {
            payment.setPaymentStatus(PaymentStatus.SUCCESS);
            payment.setCompletedAt(LocalDateTime.now());
            booking.setBookingStatus(BookingStatus.CONFIRMED);
            bookingRepository.save(booking);
            // Notify Renter: Payment Success
            notificationService.createNotification(
                    booking.getRenter(),
                    "Payment Successful",
                    "Your payment retry of ₹" + payment.getAmount().add(payment.getSecurityDeposit()) + " was successful. Your booking #" + booking.getId() + " is now CONFIRMED.",
                    NotificationType.PAYMENT_SUCCESS
            );
        } else {
            payment.setPaymentStatus(PaymentStatus.FAILED);
            booking.setBookingStatus(BookingStatus.ACCEPTED);
            bookingRepository.save(booking);

            // Notify Renter: Payment Failed
            notificationService.createNotification(
                    booking.getRenter(),
                    "Payment Failed",
                    "Your payment retry for booking #" + booking.getId() + " failed.",
                    NotificationType.SYSTEM
            );
        }

        Payment saved = paymentRepository.save(payment);

        // Repeated failures check
        if (saved.getPaymentStatus() == PaymentStatus.FAILED) {
            long failedCount = paymentRepository.countByPayerIdAndPaymentStatus(booking.getRenter().getId(), PaymentStatus.FAILED);
            if (failedCount > 3) {
                notificationService.createNotification(
                        booking.getRenter(),
                        "Repeated Failed Payments Alert",
                        "User " + booking.getRenter().getFullName() + " has triggered multiple failed payment transaction attempts (" + failedCount + " failures)",
                        NotificationType.FAILED_PAYMENTS
                );
            }
        }

        logger.info("Payment retry transaction {} completed for booking ID {}. Status: {}", saved.getTransactionReference(), booking.getId(), saved.getPaymentStatus());
        return paymentMapper.mapToResponse(saved);
    }

    @Transactional
    public PaymentResponse refundDeposit(Long paymentId, String adminEmail) {
        User admin = userRepository.findByEmail(adminEmail)
                .orElseThrow(() -> new ResourceNotFoundException("Admin not found with email: " + adminEmail));

        // Verification 1: Only admin can trigger refunds
        if (!"ROLE_ADMIN".equals(admin.getRole().getName())) {
            throw new UnauthorizedBookingAccessException("Only platform administrators can process security deposit refunds");
        }

        Payment payment = paymentRepository.findById(paymentId)
                .orElseThrow(() -> new ResourceNotFoundException("Payment record not found with ID: " + paymentId));

        Booking booking = payment.getBooking();

        // Verification 2: Refund only when BookingStatus is COMPLETED
        if (booking.getBookingStatus() != BookingStatus.COMPLETED) {
            throw new InvalidBookingException("Security deposits can only be refunded after the booking status is COMPLETED. Current booking status is: " + booking.getBookingStatus());
        }

        // Verification 3: Check if already refunded or not paid
        if (payment.getPaymentStatus() == PaymentStatus.REFUNDED) {
            throw new InvalidBookingException("Security deposit for this transaction has already been refunded");
        }
        if (payment.getPaymentStatus() != PaymentStatus.SUCCESS) {
            throw new InvalidBookingException("Only successful payment transactions can have their security deposit refunded");
        }

        payment.setPaymentStatus(PaymentStatus.REFUNDED);
        Payment savedPayment = paymentRepository.save(payment);

        // Notify Renter: Security Deposit Refunded
        notificationService.createNotification(
                booking.getRenter(),
                "Security Deposit Refunded",
                "Your security deposit of ₹" + payment.getSecurityDeposit() + " for booking #" + booking.getId() + " has been successfully refunded.",
                NotificationType.DEPOSIT_REFUNDED
        );

        logger.info("Admin {} successfully refunded security deposit for booking ID {}", adminEmail, booking.getId());

        return paymentMapper.mapToResponse(savedPayment);
    }

    @Transactional(readOnly = true)
    public InvoiceResponse getInvoice(Long bookingId, String email) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found with ID: " + bookingId));

        // Verification 1: Only participants (owner/renter) may view invoices
        if (!booking.getRenter().getEmail().equals(email) && !booking.getOwner().getEmail().equals(email)) {
            throw new AccessDeniedException("You are not authorized to view the invoice for this booking");
        }

        Payment payment = paymentRepository.findFirstByBookingIdOrderByCreatedAtDesc(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("No payment transaction found for booking ID: " + bookingId));

        // Verification 2: Payment must be SUCCESS or REFUNDED (paid)
        if (payment.getPaymentStatus() != PaymentStatus.SUCCESS && payment.getPaymentStatus() != PaymentStatus.REFUNDED) {
            throw new InvalidBookingException("Invoices are only generated for successful payment transactions");
        }

        return paymentMapper.mapToInvoice(payment);
    }

    @Transactional(readOnly = true)
    public List<PaymentResponse> getMyPayments(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + email));

        return paymentRepository.findByPayerIdOrderByCreatedAtDesc(user.getId()).stream()
                .map(paymentMapper::mapToResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<PaymentResponse> getOwnerPayments(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + email));

        return paymentRepository.findByBookingOwnerIdOrderByCreatedAtDesc(user.getId()).stream()
                .map(paymentMapper::mapToResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<PaymentResponse> getAllPayments(String adminEmail) {
        User admin = userRepository.findByEmail(adminEmail)
                .orElseThrow(() -> new ResourceNotFoundException("Admin not found with email: " + adminEmail));

        // Security check
        if (admin.getRole() == null || !admin.getRole().getName().equals("ROLE_ADMIN")) {
            throw new AccessDeniedException("Access denied: Admin role required");
        }

        return paymentRepository.findAll().stream()
                .map(paymentMapper::mapToResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public PaymentResponse getPaymentById(Long id, String email) {
        Payment payment = paymentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Payment transaction not found with ID: " + id));

        // Security validation
        if (!payment.getPayer().getEmail().equals(email) && 
            !payment.getBooking().getOwner().getEmail().equals(email)) {
            
            // Check if caller is admin
            User caller = userRepository.findByEmail(email)
                    .orElseThrow(() -> new ResourceNotFoundException("User not found"));
            if (caller.getRole() == null || !caller.getRole().getName().equals("ROLE_ADMIN")) {
                throw new AccessDeniedException("You are not authorized to view this payment transaction");
            }
        }

        return paymentMapper.mapToResponse(payment);
    }
}
