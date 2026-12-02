package com.renttech.modules.user.service;

import com.renttech.exception.ResourceNotFoundException;
import com.renttech.exception.UnauthorizedAdminException;
import com.renttech.modules.booking.entity.Booking;
import com.renttech.modules.booking.entity.BookingStatus;
import com.renttech.modules.booking.repository.BookingRepository;
import com.renttech.modules.equipment.entity.AvailabilityStatus;
import com.renttech.modules.equipment.entity.Equipment;
import com.renttech.modules.equipment.repository.EquipmentRepository;
import com.renttech.modules.kyc.entity.KYCStatus;
import com.renttech.modules.kyc.entity.KYCVerification;
import com.renttech.modules.kyc.repository.KYCVerificationRepository;
import com.renttech.modules.notification.entity.Notification;
import com.renttech.modules.notification.repository.NotificationRepository;
import com.renttech.modules.payment.entity.Payment;
import com.renttech.modules.payment.entity.PaymentStatus;
import com.renttech.modules.payment.repository.PaymentRepository;
import com.renttech.modules.review.entity.Review;
import com.renttech.modules.review.repository.ReviewRepository;
import com.renttech.modules.user.dto.AdminUserSummaryResponse;
import com.renttech.modules.user.dto.UserInvestigationDetailResponse;
import com.renttech.modules.user.entity.AccountStatus;
import com.renttech.modules.user.entity.User;
import com.renttech.modules.user.repository.UserRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class AdminUserService {

    private final UserRepository userRepository;
    private final EquipmentRepository equipmentRepository;
    private final BookingRepository bookingRepository;
    private final PaymentRepository paymentRepository;
    private final ReviewRepository reviewRepository;
    private final KYCVerificationRepository kycVerificationRepository;
    private final NotificationRepository notificationRepository;
    private final com.renttech.modules.notification.service.NotificationService notificationService;

    public AdminUserService(UserRepository userRepository,
                            EquipmentRepository equipmentRepository,
                            BookingRepository bookingRepository,
                            PaymentRepository paymentRepository,
                            ReviewRepository reviewRepository,
                            KYCVerificationRepository kycVerificationRepository,
                            NotificationRepository notificationRepository,
                            com.renttech.modules.notification.service.NotificationService notificationService) {
        this.userRepository = userRepository;
        this.equipmentRepository = equipmentRepository;
        this.bookingRepository = bookingRepository;
        this.paymentRepository = paymentRepository;
        this.reviewRepository = reviewRepository;
        this.kycVerificationRepository = kycVerificationRepository;
        this.notificationRepository = notificationRepository;
        this.notificationService = notificationService;
    }

    public void verifyAdmin(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + email));
        if (!"ROLE_ADMIN".equals(user.getRole().getName())) {
            throw new UnauthorizedAdminException("Access denied: Admin role required.");
        }
    }

    @Transactional(readOnly = true)
    public Page<AdminUserSummaryResponse> searchAndFilterUsers(String adminEmail, String search, String filterType, Pageable pageable) {
        verifyAdmin(adminEmail);
        Page<User> userPage;
        
        if ("VERIFIED".equalsIgnoreCase(filterType)) {
            userPage = userRepository.searchUsers(search, null, true, pageable);
        } else if ("PENDING_KYC".equalsIgnoreCase(filterType)) {
            userPage = userRepository.findPendingKycUsers(search, pageable);
        } else if ("SUSPENDED".equalsIgnoreCase(filterType)) {
            userPage = userRepository.searchUsers(search, AccountStatus.SUSPENDED, null, pageable);
        } else if ("ACTIVE".equalsIgnoreCase(filterType)) {
            userPage = userRepository.searchUsers(search, AccountStatus.ACTIVE, null, pageable);
        } else if ("FLAGGED".equalsIgnoreCase(filterType)) {
            // Flagged requires full computation of risk. We load matched users and filter.
            List<User> matchedUsers = userRepository.searchAllUsersList(search);
            List<AdminUserSummaryResponse> flaggedSummaries = new ArrayList<>();
            for (User user : matchedUsers) {
                AdminUserSummaryResponse summary = buildUserSummary(user);
                if (!"NO_ISSUES".equals(summary.getRiskLevel())) {
                    flaggedSummaries.add(summary);
                }
            }
            
            int start = (int) pageable.getOffset();
            int end = Math.min((start + pageable.getPageSize()), flaggedSummaries.size());
            List<AdminUserSummaryResponse> subList = (start <= flaggedSummaries.size()) 
                    ? flaggedSummaries.subList(start, end) 
                    : new ArrayList<>();
            return new PageImpl<>(subList, pageable, flaggedSummaries.size());
        } else {
            userPage = userRepository.searchUsers(search, null, null, pageable);
        }

        List<AdminUserSummaryResponse> summaries = userPage.getContent().stream()
                .map(this::buildUserSummary)
                .collect(Collectors.toList());

        return new PageImpl<>(summaries, pageable, userPage.getTotalElements());
    }

    private AdminUserSummaryResponse buildUserSummary(User user) {
        String kycStatus = "UNVERIFIED";
        KYCVerification latestKyc = kycVerificationRepository
                .findFirstByUserIdOrderBySubmittedAtDesc(user.getId())
                .orElse(null);
        if (latestKyc != null) {
            kycStatus = latestKyc.getStatus().name();
        }

        long totalEquip = equipmentRepository.countByOwnerIdAndDeletedFalse(user.getId());
        long totalBookings = bookingRepository.countByRenterId(user.getId());

        // Perform risk analysis
        UserInvestigationDetailResponse.RiskReport riskReport = calculateRiskReport(user);

        return new AdminUserSummaryResponse(
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getRole().getName(),
                kycStatus,
                user.getStatus().name(),
                user.getCreatedAt(),
                user.getLastLoginAt(),
                totalEquip,
                totalBookings,
                user.getAverageRating(),
                riskReport.riskLevel,
                riskReport.reasons
        );
    }

    @Transactional(readOnly = true)
    public UserInvestigationDetailResponse investigateUser(String adminEmail, Long userId) {
        verifyAdmin(adminEmail);
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with ID: " + userId));

        // 1. Profile Info
        UserInvestigationDetailResponse.ProfileInfo profile = new UserInvestigationDetailResponse.ProfileInfo();
        profile.id = user.getId();
        profile.fullName = user.getFullName();
        profile.email = user.getEmail();
        profile.phone = user.getPhone();
        profile.role = user.getRole().getName();
        profile.accountStatus = user.getStatus().name();
        profile.createdAt = user.getCreatedAt();
        profile.lastLoginAt = user.getLastLoginAt();

        String kycStatus = "UNVERIFIED";
        KYCVerification latestKyc = kycVerificationRepository
                .findFirstByUserIdOrderBySubmittedAtDesc(user.getId())
                .orElse(null);
        if (latestKyc != null) {
            kycStatus = latestKyc.getStatus().name();
        }
        profile.kycStatus = kycStatus;

        // 2. Equipment Stats & List
        UserInvestigationDetailResponse.EquipmentStats eqStats = new UserInvestigationDetailResponse.EquipmentStats();
        eqStats.totalListings = equipmentRepository.countByOwnerIdAndDeletedFalse(userId);
        eqStats.available = equipmentRepository.countByOwnerIdAndAvailabilityStatusAndDeletedFalse(userId, AvailabilityStatus.AVAILABLE);
        eqStats.rented = equipmentRepository.countByOwnerIdAndAvailabilityStatusAndDeletedFalse(userId, AvailabilityStatus.RENTED);
        eqStats.deleted = equipmentRepository.countByOwnerIdAndDeletedTrue(userId);

        List<Equipment> equipmentList = equipmentRepository.findByOwnerId(userId);
        List<UserInvestigationDetailResponse.EquipmentSummary> eqSummaries = equipmentList.stream().map(eq -> {
            UserInvestigationDetailResponse.EquipmentSummary summary = new UserInvestigationDetailResponse.EquipmentSummary();
            summary.id = eq.getId();
            summary.title = eq.getTitle();
            summary.category = eq.getCategory();
            summary.dailyRentalPrice = eq.getDailyRentalPrice();
            summary.availabilityStatus = eq.getAvailabilityStatus().name();
            summary.deleted = eq.isDeleted();
            return summary;
        }).collect(Collectors.toList());

        // 3. Booking History (both as renter and owner)
        List<Booking> renterBookings = bookingRepository.findByRenterId(userId);
        List<Booking> ownerBookings = bookingRepository.findByOwnerId(userId);
        List<Booking> allBookings = new ArrayList<>();
        allBookings.addAll(renterBookings);
        allBookings.addAll(ownerBookings);
        
        List<UserInvestigationDetailResponse.BookingSummary> bookingSummaries = allBookings.stream()
                .sorted(Comparator.comparing(Booking::getCreatedAt).reversed())
                .map(b -> {
                    UserInvestigationDetailResponse.BookingSummary summary = new UserInvestigationDetailResponse.BookingSummary();
                    summary.id = b.getId();
                    summary.equipmentId = b.getEquipment().getId();
                    summary.equipmentTitle = b.getEquipment().getTitle();
                    summary.ownerName = b.getOwner().getFullName();
                    summary.renterName = b.getRenter().getFullName();
                    summary.startDate = b.getStartDate();
                    summary.endDate = b.getEndDate();
                    summary.bookingStatus = b.getBookingStatus().name();
                    
                    Payment payment = paymentRepository.findFirstByBookingIdOrderByCreatedAtDesc(b.getId()).orElse(null);
                    summary.paymentStatus = (payment != null) ? payment.getPaymentStatus().name() : "UNPAID";
                    return summary;
                }).collect(Collectors.toList());

        // 4. Payment History (either as payer or owner)
        List<Payment> payerPayments = paymentRepository.findByPayerIdOrderByCreatedAtDesc(userId);
        List<Payment> ownerPayments = paymentRepository.findByBookingOwnerIdOrderByCreatedAtDesc(userId);
        List<Payment> allPayments = new ArrayList<>();
        allPayments.addAll(payerPayments);
        allPayments.addAll(ownerPayments);

        List<UserInvestigationDetailResponse.PaymentSummary> paymentSummaries = allPayments.stream()
                .sorted(Comparator.comparing(Payment::getCreatedAt).reversed())
                .distinct()
                .map(p -> {
                    UserInvestigationDetailResponse.PaymentSummary summary = new UserInvestigationDetailResponse.PaymentSummary();
                    summary.transactionReference = p.getTransactionReference();
                    summary.invoiceNumber = p.getInvoiceNumber();
                    summary.amount = p.getAmount();
                    summary.deposit = p.getSecurityDeposit();
                    summary.status = p.getPaymentStatus().name();
                    summary.paymentDate = p.getCreatedAt();
                    return summary;
                }).collect(Collectors.toList());

        // 5. Review History
        UserInvestigationDetailResponse.ReviewStats reviewStats = new UserInvestigationDetailResponse.ReviewStats();
        reviewStats.averageRating = user.getAverageRating();
        reviewStats.totalReviews = user.getTotalReviews();

        List<Review> reviewsRec = reviewRepository.findByRevieweeIdOrderByCreatedAtDesc(userId);
        List<UserInvestigationDetailResponse.ReviewSummary> recSummaries = reviewsRec.stream().map(r -> {
            UserInvestigationDetailResponse.ReviewSummary summary = new UserInvestigationDetailResponse.ReviewSummary();
            summary.id = r.getId();
            summary.reviewerName = r.getReviewer().getFullName();
            summary.revieweeName = r.getReviewee().getFullName();
            summary.rating = r.getRating();
            summary.comment = r.getComment();
            summary.createdAt = r.getCreatedAt();
            return summary;
        }).collect(Collectors.toList());

        List<Review> reviewsGiv = reviewRepository.findByReviewerIdOrderByCreatedAtDesc(userId);
        List<UserInvestigationDetailResponse.ReviewSummary> givSummaries = reviewsGiv.stream().map(r -> {
            UserInvestigationDetailResponse.ReviewSummary summary = new UserInvestigationDetailResponse.ReviewSummary();
            summary.id = r.getId();
            summary.reviewerName = r.getReviewer().getFullName();
            summary.revieweeName = r.getReviewee().getFullName();
            summary.rating = r.getRating();
            summary.comment = r.getComment();
            summary.createdAt = r.getCreatedAt();
            return summary;
        }).collect(Collectors.toList());

        // 6. Notification History
        List<Notification> notificationList = notificationRepository.findByRecipientIdOrderByCreatedAtDesc(userId);
        List<UserInvestigationDetailResponse.NotificationSummary> notifSummaries = notificationList.stream().map(n -> {
            UserInvestigationDetailResponse.NotificationSummary summary = new UserInvestigationDetailResponse.NotificationSummary();
            summary.id = n.getId();
            summary.message = n.getMessage();
            summary.read = n.isRead();
            summary.createdAt = n.getCreatedAt();
            return summary;
        }).collect(Collectors.toList());

        // 7. Risk Report
        UserInvestigationDetailResponse.RiskReport riskReport = calculateRiskReport(user);

        // 8. Compile Activity Timeline
        List<UserInvestigationDetailResponse.TimelineEvent> timeline = compileTimeline(user, latestKyc, kycStatus, equipmentList, allBookings, allPayments, reviewsRec, reviewsGiv);

        return new UserInvestigationDetailResponse(
                profile,
                eqStats,
                eqSummaries,
                bookingSummaries,
                paymentSummaries,
                reviewStats,
                recSummaries,
                givSummaries,
                notifSummaries,
                timeline,
                riskReport
        );
    }

    @Transactional
    public void suspendUser(String adminEmail, Long userId) {
        verifyAdmin(adminEmail);
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with ID: " + userId));
        user.setStatus(AccountStatus.SUSPENDED);
        userRepository.save(user);

        notificationService.createNotification(
                user,
                "Account Suspended",
                "Your account has been suspended by the platform administrator.",
                com.renttech.modules.notification.entity.NotificationType.USER_SUSPENDED
        );
    }

    @Transactional
    public void reactivateUser(String adminEmail, Long userId) {
        verifyAdmin(adminEmail);
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with ID: " + userId));
        user.setStatus(AccountStatus.ACTIVE);
        userRepository.save(user);
    }

    private UserInvestigationDetailResponse.RiskReport calculateRiskReport(User user) {
        List<String> reasons = new ArrayList<>();
        String riskLevel = "NO_ISSUES";

        // Rule 1: More than 5 booking cancellations within 30 days
        long cancelCount = bookingRepository.countByRenterIdAndBookingStatusAndUpdatedAtAfter(
                user.getId(), BookingStatus.CANCELLED, LocalDateTime.now().minusDays(30)
        );
        if (cancelCount > 5) {
            reasons.add("More than 5 booking cancellations within 30 days (" + cancelCount + " cancellations)");
            riskLevel = "HIGH";
        }

        // Rule 2: Average rating below 2.5
        if (user.getAverageRating() < 2.5 && user.getTotalReviews() > 0) {
            reasons.add("Average rating is below 2.5 (" + user.getAverageRating() + " stars)");
            riskLevel = "HIGH";
        }

        // Rule 3: More than 3 failed payment attempts
        long failedPayments = paymentRepository.countByPayerIdAndPaymentStatus(user.getId(), PaymentStatus.FAILED);
        if (failedPayments > 3) {
            reasons.add("More than 3 failed payment attempts (" + failedPayments + " failed attempts)");
            if (!"HIGH".equals(riskLevel)) riskLevel = "MEDIUM";
        }

        // Rule 4: More than 3 rejected KYC submissions
        long rejectedKyc = kycVerificationRepository.findByUserId(user.getId()).stream()
                .filter(k -> k.getStatus() == KYCStatus.REJECTED)
                .count();
        if (rejectedKyc > 3) {
            reasons.add("More than 3 rejected KYC submissions (" + rejectedKyc + " rejections)");
            if (!"HIGH".equals(riskLevel)) riskLevel = "MEDIUM";
        }

        // Rule 5: More than 5 reviews with rating 1 star
        long oneStarReviews = reviewRepository.countByRevieweeIdAndRating(user.getId(), 1);
        if (oneStarReviews > 5) {
            reasons.add("More than 5 1-star reviews received (" + oneStarReviews + " reviews)");
            if (!"HIGH".equals(riskLevel) && !"MEDIUM".equals(riskLevel)) riskLevel = "LOW";
        }

        // Rule 6: More than 10 equipment listings created within one day
        long dayListings = equipmentRepository.countByOwnerIdAndCreatedAtAfter(user.getId(), LocalDateTime.now().minusDays(1));
        if (dayListings > 10) {
            reasons.add("More than 10 equipment listings created in 24 hours (" + dayListings + " listings)");
            if (!"HIGH".equals(riskLevel) && !"MEDIUM".equals(riskLevel)) riskLevel = "LOW";
        }

        return new UserInvestigationDetailResponse.RiskReport(riskLevel, reasons);
    }

    private List<UserInvestigationDetailResponse.TimelineEvent> compileTimeline(
            User user, KYCVerification latestKyc, String kycStatus,
            List<Equipment> equipmentList, List<Booking> bookings,
            List<Payment> payments, List<Review> reviewsReceived, List<Review> reviewsGiven
    ) {
        List<UserInvestigationDetailResponse.TimelineEvent> events = new ArrayList<>();

        // 1. Registered
        events.add(new UserInvestigationDetailResponse.TimelineEvent(
                "Registered",
                "User account registered on the platform.",
                user.getCreatedAt(),
                "REGISTRATION"
        ));

        // 2. KYC Submissions and Reviews
        List<KYCVerification> allKyc = kycVerificationRepository.findByUserId(user.getId());
        for (KYCVerification kyc : allKyc) {
            events.add(new UserInvestigationDetailResponse.TimelineEvent(
                    "Submitted KYC",
                    "Submitted KYC details using document: " + kyc.getDocumentType() + " (" + kyc.getDocumentNumber() + ")",
                    kyc.getSubmittedAt(),
                    "KYC"
            ));
            if (kyc.getReviewedAt() != null) {
                events.add(new UserInvestigationDetailResponse.TimelineEvent(
                        kyc.getStatus() == KYCStatus.APPROVED ? "KYC Approved" : "KYC Rejected",
                        kyc.getStatus() == KYCStatus.APPROVED ? "KYC verification approved." : "KYC verification rejected: " + kyc.getRejectionReason(),
                        kyc.getReviewedAt(),
                        "KYC"
                ));
            }
        }

        // 3. Created Equipment Listings
        for (Equipment eq : equipmentList) {
            events.add(new UserInvestigationDetailResponse.TimelineEvent(
                    "Created Equipment",
                    "Listed gear: " + eq.getTitle() + " under category " + eq.getCategory(),
                    eq.getCreatedAt(),
                    "EQUIPMENT"
            ));
        }

        // 4. Booking Requests
        for (Booking b : bookings) {
            boolean isRenter = b.getRenter().getId().equals(user.getId());
            events.add(new UserInvestigationDetailResponse.TimelineEvent(
                    isRenter ? "Requested Booking" : "Received Booking",
                    "Booking ID #" + b.getId() + " for equipment: " + b.getEquipment().getTitle(),
                    b.getCreatedAt(),
                    "BOOKING"
            ));

            if (b.getBookingStatus() == BookingStatus.ACCEPTED) {
                events.add(new UserInvestigationDetailResponse.TimelineEvent(
                        "Accepted Booking",
                        "Booking ID #" + b.getId() + " accepted by owner.",
                        b.getUpdatedAt(),
                        "BOOKING"
                ));
            } else if (b.getBookingStatus() == BookingStatus.REJECTED) {
                events.add(new UserInvestigationDetailResponse.TimelineEvent(
                        "Rejected Booking",
                        "Booking ID #" + b.getId() + " rejected by owner.",
                        b.getUpdatedAt(),
                        "BOOKING"
                ));
            } else if (b.getBookingStatus() == BookingStatus.CANCELLED) {
                events.add(new UserInvestigationDetailResponse.TimelineEvent(
                        "Cancelled Booking",
                        "Booking ID #" + b.getId() + " was cancelled.",
                        b.getUpdatedAt(),
                        "BOOKING"
                ));
            } else if (b.getBookingStatus() == BookingStatus.COMPLETED) {
                events.add(new UserInvestigationDetailResponse.TimelineEvent(
                        "Completed Booking",
                        "Booking ID #" + b.getId() + " completed and gear returned.",
                        b.getUpdatedAt(),
                        "BOOKING"
                ));
            }
        }

        // 5. Payment Events
        for (Payment p : payments) {
            boolean isPayer = p.getPayer().getId().equals(user.getId());
            events.add(new UserInvestigationDetailResponse.TimelineEvent(
                    p.getPaymentStatus() == PaymentStatus.SUCCESS ? "Payment Successful" : "Payment " + p.getPaymentStatus().name(),
                    "Transaction Ref: " + p.getTransactionReference() + " for amount " + p.getAmount() + " (deposit: " + p.getSecurityDeposit() + ")",
                    p.getCreatedAt(),
                    "PAYMENT"
            ));
        }

        // 6. Reviews Received
        for (Review r : reviewsReceived) {
            events.add(new UserInvestigationDetailResponse.TimelineEvent(
                    "Review Received",
                    "Received rating " + r.getRating() + " stars from " + r.getReviewer().getFullName(),
                    r.getCreatedAt(),
                    "REVIEW"
                ));
        }

        // 7. Reviews Given
        for (Review r : reviewsGiven) {
            events.add(new UserInvestigationDetailResponse.TimelineEvent(
                    "Review Given",
                    "Reviewed " + r.getReviewee().getFullName() + " with rating " + r.getRating() + " stars",
                    r.getCreatedAt(),
                    "REVIEW"
            ));
        }

        // Sort chronologically (oldest to newest)
        events.sort(Comparator.comparing(UserInvestigationDetailResponse.TimelineEvent::getTimestamp));
        return events;
    }
}
