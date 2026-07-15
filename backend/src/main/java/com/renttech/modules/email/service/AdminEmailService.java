package com.renttech.modules.email.service;

import com.renttech.modules.booking.entity.BookingStatus;
import com.renttech.modules.booking.repository.BookingRepository;
import com.renttech.modules.email.template.EmailTemplateService;
import com.renttech.modules.equipment.repository.EquipmentRepository;
import com.renttech.modules.kyc.entity.KYCStatus;
import com.renttech.modules.kyc.entity.KYCVerification;
import com.renttech.modules.kyc.repository.KYCVerificationRepository;
import com.renttech.modules.payment.entity.PaymentStatus;
import com.renttech.modules.payment.repository.PaymentRepository;
import com.renttech.modules.review.repository.ReviewRepository;
import com.renttech.modules.user.entity.AccountStatus;
import com.renttech.modules.user.entity.User;
import com.renttech.modules.user.repository.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class AdminEmailService {

    private final EmailService emailService;
    private final EmailTemplateService templateService;
    private final UserRepository userRepository;
    private final KYCVerificationRepository kycVerificationRepository;
    private final BookingRepository bookingRepository;
    private final PaymentRepository paymentRepository;
    private final ReviewRepository reviewRepository;
    private final EquipmentRepository equipmentRepository;

    @Value("${renttech.admin.email:admin@renttech.com}")
    private String adminEmailAddress;

    public AdminEmailService(EmailService emailService,
                             EmailTemplateService templateService,
                             UserRepository userRepository,
                             KYCVerificationRepository kycVerificationRepository,
                             BookingRepository bookingRepository,
                             PaymentRepository paymentRepository,
                             ReviewRepository reviewRepository,
                             EquipmentRepository equipmentRepository) {
        this.emailService = emailService;
        this.templateService = templateService;
        this.userRepository = userRepository;
        this.kycVerificationRepository = kycVerificationRepository;
        this.bookingRepository = bookingRepository;
        this.paymentRepository = paymentRepository;
        this.reviewRepository = reviewRepository;
        this.equipmentRepository = equipmentRepository;
    }

    public String getAdminEmailAddress() {
        return adminEmailAddress;
    }

    public void sendNewKYCSubmission(KYCVerification verification) {
        String body = templateService.compileAdminKycAlertTemplate(
                verification.getUser().getFullName(),
                verification.getDocumentType(),
                verification.getDocumentNumber()
        );
        emailService.sendHtmlEmail(adminEmailAddress, "Admin Alert: New KYC Verification Pending", body);
    }

    public void sendHighRiskUserAlert(User user, List<String> reasons) {
        String body = templateService.compileHighRiskAlertTemplate(user.getFullName(), reasons);
        emailService.sendHtmlEmail(adminEmailAddress, "Admin Alert: Suspicious Activity Detected (" + user.getFullName() + ")", body);
    }

    public void sendRepeatedFailedPayments(User user, long failedCount) {
        String body = templateService.compileHighRiskAlertTemplate(
                user.getFullName(),
                List.of("User has triggered multiple failed payment transaction attempts (" + failedCount + " failures)")
        );
        emailService.sendHtmlEmail(adminEmailAddress, "Admin Alert: Repeated Failed Payments (" + user.getFullName() + ")", body);
    }

    public void sendInvestigationAlert(User user, String reason) {
        String body = templateService.compileInvestigationAlertTemplate(user.getFullName(), reason);
        emailService.sendHtmlEmail(adminEmailAddress, "Admin Alert: Manual Profile Audit Required (" + user.getFullName() + ")", body);
    }

    public void sendCriticalSystemAlert(String description) {
        String body = templateService.compileCriticalErrorTemplate(description);
        emailService.sendHtmlEmail(adminEmailAddress, "Admin Alert: Critical Platform Operational Exception", body);
    }

    public void sendDailySummary(String recipientAdminEmail) {
        LocalDateTime startOfToday = LocalDateTime.now().withHour(0).withMinute(0).withSecond(0).withNano(0);

        // 1. Calculations
        int newUsers = (int) userRepository.findAll().stream()
                .filter(u -> u.getCreatedAt() != null && u.getCreatedAt().isAfter(startOfToday))
                .count();

        int pendingKyc = (int) kycVerificationRepository.findByStatus(KYCStatus.PENDING).size();

        int approvedKyc = (int) kycVerificationRepository.findAll().stream()
                .filter(k -> k.getStatus() == KYCStatus.APPROVED && k.getReviewedAt() != null && k.getReviewedAt().isAfter(startOfToday))
                .count();

        int rejectedKyc = (int) kycVerificationRepository.findAll().stream()
                .filter(k -> k.getStatus() == KYCStatus.REJECTED && k.getReviewedAt() != null && k.getReviewedAt().isAfter(startOfToday))
                .count();

        int bookingsCount = (int) bookingRepository.findAll().stream()
                .filter(b -> b.getCreatedAt() != null && b.getCreatedAt().isAfter(startOfToday))
                .count();

        BigDecimal volume = paymentRepository.findAll().stream()
                .filter(p -> p.getPaymentStatus() == PaymentStatus.SUCCESS && p.getCompletedAt() != null && p.getCompletedAt().isAfter(startOfToday))
                .map(p -> p.getAmount().add(p.getSecurityDeposit()))
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        int failedPayments = (int) paymentRepository.findAll().stream()
                .filter(p -> p.getPaymentStatus() == PaymentStatus.FAILED && p.getCreatedAt() != null && p.getCreatedAt().isAfter(startOfToday))
                .count();

        int suspendedCount = (int) userRepository.findAll().stream()
                .filter(u -> u.getStatus() == AccountStatus.SUSPENDED)
                .count();

        // Count flagged / high risk users
        int flaggedCount = 0;
        int highRiskCount = 0;
        List<User> allUsers = userRepository.findAll();
        for (User u : allUsers) {
            boolean isFlagged = false;
            boolean isHigh = false;

            // cancellations > 5
            long cancelCount = bookingRepository.countByRenterIdAndBookingStatusAndUpdatedAtAfter(u.getId(), BookingStatus.CANCELLED, LocalDateTime.now().minusDays(30));
            if (cancelCount > 5) {
                isFlagged = true;
                isHigh = true;
            }

            // rating < 2.5
            if (u.getAverageRating() < 2.5 && u.getTotalReviews() > 0) {
                isFlagged = true;
                isHigh = true;
            }

            // failed payments > 3
            long failedCount = paymentRepository.countByPayerIdAndPaymentStatus(u.getId(), PaymentStatus.FAILED);
            if (failedCount > 3) {
                isFlagged = true;
            }

            // rejected kyc > 3
            long rejectedCount = kycVerificationRepository.findByUserId(u.getId()).stream().filter(k -> k.getStatus() == KYCStatus.REJECTED).count();
            if (rejectedCount > 3) {
                isFlagged = true;
            }

            // 1-star reviews > 5
            long oneStarCount = reviewRepository.countByRevieweeIdAndRating(u.getId(), 1);
            if (oneStarCount > 5) {
                isFlagged = true;
            }

            // listings day > 10
            long dayListings = equipmentRepository.countByOwnerIdAndCreatedAtAfter(u.getId(), LocalDateTime.now().minusDays(1));
            if (dayListings > 10) {
                isFlagged = true;
            }

            if (isHigh) {
                highRiskCount++;
            }
            if (isFlagged) {
                flaggedCount++;
            }
        }

        String body = templateService.compileDailySummaryTemplate(
                newUsers, pendingKyc, approvedKyc, rejectedKyc,
                bookingsCount, volume.toString(), failedPayments,
                suspendedCount, flaggedCount, highRiskCount
        );

        emailService.sendHtmlEmail(recipientAdminEmail, "Admin: Daily Platform Performance Summary", body);
    }
}
