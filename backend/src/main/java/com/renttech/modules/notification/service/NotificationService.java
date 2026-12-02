package com.renttech.modules.notification.service;

import com.renttech.exception.ResourceNotFoundException;
import com.renttech.modules.booking.entity.Booking;
import com.renttech.modules.booking.repository.BookingRepository;
import com.renttech.modules.email.service.AdminEmailService;
import com.renttech.modules.email.service.UserEmailService;
import com.renttech.modules.kyc.entity.KYCVerification;
import com.renttech.modules.kyc.repository.KYCVerificationRepository;
import com.renttech.modules.notification.dto.NotificationResponse;
import com.renttech.modules.notification.entity.Notification;
import com.renttech.modules.notification.entity.NotificationType;
import com.renttech.modules.notification.mapper.NotificationMapper;
import com.renttech.modules.notification.repository.NotificationRepository;
import com.renttech.modules.payment.entity.Payment;
import com.renttech.modules.payment.repository.PaymentRepository;
import com.renttech.modules.user.entity.User;
import com.renttech.modules.user.repository.UserRepository;
import com.renttech.modules.kyc.entity.KYCStatus;
import com.renttech.modules.payment.entity.PaymentStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.util.List;
import java.util.Comparator;

@Service
public class NotificationService {

    private static final Logger logger = LoggerFactory.getLogger(NotificationService.class);

    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;
    private final NotificationMapper notificationMapper;
    
    private final BookingRepository bookingRepository;
    private final PaymentRepository paymentRepository;
    private final KYCVerificationRepository kycVerificationRepository;
    private final UserEmailService userEmailService;
    private final AdminEmailService adminEmailService;

    public NotificationService(NotificationRepository notificationRepository,
                               UserRepository userRepository,
                               NotificationMapper notificationMapper,
                               BookingRepository bookingRepository,
                               PaymentRepository paymentRepository,
                               KYCVerificationRepository kycVerificationRepository,
                               UserEmailService userEmailService,
                               AdminEmailService adminEmailService) {
        this.notificationRepository = notificationRepository;
        this.userRepository = userRepository;
        this.notificationMapper = notificationMapper;
        this.bookingRepository = bookingRepository;
        this.paymentRepository = paymentRepository;
        this.kycVerificationRepository = kycVerificationRepository;
        this.userEmailService = userEmailService;
        this.adminEmailService = adminEmailService;
    }

    @Transactional
    public void createNotification(User recipient, String title, String message, NotificationType type) {
        // 1. Persist in-app notifications
        if (recipient != null) {
            Notification notification = new Notification(recipient, title, message, type);
            notificationRepository.save(notification);
        } else {
            // Broad alert for Admin
            List<User> allUsers = userRepository.findAll();
            for (User u : allUsers) {
                if (u.getRole() != null && "ROLE_ADMIN".equals(u.getRole().getName())) {
                    Notification notification = new Notification(u, title, message, type);
                    notificationRepository.save(notification);
                }
            }
        }

        // 2. Dispatch Email (wrapped in try-catch to avoid transaction rollbacks)
        try {
            dispatchEmail(recipient, message, type);
        } catch (Exception e) {
            logger.error("Failed to dispatch email for notification type: {}. Error: {}", type, e.getMessage(), e);
        }
    }

    private void dispatchEmail(User recipient, String message, NotificationType type) {
        switch (type) {
            case WELCOME:
                userEmailService.sendWelcomeEmail(recipient);
                break;
            case BOOKING_CREATED:
                bookingRepository.findByOwnerIdOrderByCreatedAtDesc(recipient.getId()).stream().findFirst()
                        .ifPresent(userEmailService::sendBookingCreated);
                break;
            case BOOKING_ACCEPTED:
                bookingRepository.findByRenterIdOrderByCreatedAtDesc(recipient.getId()).stream().findFirst()
                        .ifPresent(userEmailService::sendBookingAccepted);
                break;
            case BOOKING_REJECTED:
                bookingRepository.findByRenterIdOrderByCreatedAtDesc(recipient.getId()).stream().findFirst()
                        .ifPresent(userEmailService::sendBookingRejected);
                break;
            case BOOKING_CANCELLED:
                bookingRepository.findByOwnerIdOrderByCreatedAtDesc(recipient.getId()).stream().findFirst()
                        .ifPresent(b -> userEmailService.sendBookingCancelled(b, b.getRenter()));
                break;
            case KYC_APPROVED:
                userEmailService.sendKYCApproved(recipient);
                break;
            case KYC_REJECTED:
                // Extract rejection reason from the message or KYC record
                kycVerificationRepository.findFirstByUserIdOrderBySubmittedAtDesc(recipient.getId())
                        .ifPresent(k -> userEmailService.sendKYCRejected(recipient, k.getRejectionReason() != null ? k.getRejectionReason() : message));
                break;
            case PAYMENT_SUCCESS:
                paymentRepository.findByPayerIdOrderByCreatedAtDesc(recipient.getId()).stream().findFirst()
                        .ifPresent(userEmailService::sendPaymentSuccess);
                break;
            case DEPOSIT_REFUNDED:
                paymentRepository.findByPayerIdOrderByCreatedAtDesc(recipient.getId()).stream().findFirst()
                        .ifPresent(userEmailService::sendDepositRefunded);
                break;
            case USER_SUSPENDED:
                userEmailService.sendSuspensionEmail(recipient);
                break;
            case KYC_SUBMITTED:
                kycVerificationRepository.findByStatus(KYCStatus.PENDING).stream()
                        .sorted(Comparator.comparing(KYCVerification::getSubmittedAt).reversed())
                        .findFirst()
                        .ifPresent(adminEmailService::sendNewKYCSubmission);
                break;
            case HIGH_RISK_USER:
                // High risk user alert - recipient is the flagged user
                if (recipient != null) {
                    adminEmailService.sendInvestigationAlert(recipient, message);
                }
                break;
            case FAILED_PAYMENTS:
                if (recipient != null) {
                    long count = paymentRepository.countByPayerIdAndPaymentStatus(recipient.getId(), PaymentStatus.FAILED);
                    adminEmailService.sendRepeatedFailedPayments(recipient, count);
                }
                break;
            case INVESTIGATION_ALERT:
                if (recipient != null) {
                    adminEmailService.sendInvestigationAlert(recipient, message);
                }
                break;
            case CRITICAL_ERROR:
                adminEmailService.sendCriticalSystemAlert(message);
                break;
            default:
                // Don't send emails for other events (review received, simple chat messages, etc.)
                break;
        }
    }

    @Transactional(readOnly = true)
    public Page<NotificationResponse> getMyNotifications(String email, Pageable pageable) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + email));

        // Future retention policy hook:
        // We could filter out records older than 90 days here if needed.
        
        return notificationRepository.findByRecipientIdOrderByCreatedAtDescIdDesc(user.getId(), pageable)
                .map(notificationMapper::mapToResponse);
    }

    @Transactional(readOnly = true)
    public int getMyUnreadCount(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + email));
        return notificationRepository.countByRecipientIdAndIsReadFalse(user.getId());
    }

    @Transactional
    public NotificationResponse markAsRead(Long id, String email) {
        Notification notification = notificationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Notification not found with ID: " + id));

        // Authorization check: User must own the notification
        if (!notification.getRecipient().getEmail().equals(email)) {
            throw new AccessDeniedException("You are not authorized to access this notification");
        }

        notification.setRead(true);
        Notification saved = notificationRepository.save(notification);
        return notificationMapper.mapToResponse(saved);
    }

    @Transactional
    public void markAllRead(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + email));

        notificationRepository.markAllReadForRecipient(user.getId());
    }

    @Transactional
    public void deleteNotification(Long id, String email) {
        Notification notification = notificationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Notification not found with ID: " + id));

        // Authorization check: User must own the notification
        if (!notification.getRecipient().getEmail().equals(email)) {
            throw new AccessDeniedException("You are not authorized to delete this notification");
        }

        notificationRepository.delete(notification);
    }

    @Transactional
    public void createSystemNotification(String title, String message, String adminEmail) {
        User admin = userRepository.findByEmail(adminEmail)
                .orElseThrow(() -> new ResourceNotFoundException("Admin not found with email: " + adminEmail));

        // Double-check authorization
        if (admin.getRole() == null || !admin.getRole().getName().equals("ROLE_ADMIN")) {
            throw new AccessDeniedException("Only administrators can broadcast SYSTEM notifications");
        }

        // Broadcast to all users in a simple loop (Placement Edition standard)
        List<User> allUsers = userRepository.findAll();
        for (User user : allUsers) {
            Notification notification = new Notification(user, title, message, NotificationType.SYSTEM);
            notificationRepository.save(notification);
        }
    }
}
