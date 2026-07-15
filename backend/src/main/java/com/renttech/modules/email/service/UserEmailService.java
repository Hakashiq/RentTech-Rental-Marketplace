package com.renttech.modules.email.service;

import com.renttech.modules.booking.entity.Booking;
import com.renttech.modules.email.template.EmailTemplateService;
import com.renttech.modules.payment.entity.Payment;
import com.renttech.modules.user.entity.User;
import org.springframework.stereotype.Service;

@Service
public class UserEmailService {

    private final EmailService emailService;
    private final EmailTemplateService templateService;

    public UserEmailService(EmailService emailService, EmailTemplateService templateService) {
        this.emailService = emailService;
        this.templateService = templateService;
    }

    public void sendWelcomeEmail(User user) {
        String body = templateService.compileWelcomeTemplate(user.getFullName());
        emailService.sendHtmlEmail(user.getEmail(), "Welcome to RentTech!", body);
    }

    public void sendBookingCreated(Booking booking) {
        String dates = booking.getStartDate() + " to " + booking.getEndDate();
        String body = templateService.compileBookingCreatedTemplate(
                booking.getOwner().getFullName(),
                booking.getRenter().getFullName(),
                booking.getEquipment().getTitle(),
                dates,
                booking.getTotalPrice().toString()
        );
        emailService.sendHtmlEmail(booking.getOwner().getEmail(), "RentTech: New Rental Request Received", body);
    }

    public void sendBookingAccepted(Booking booking) {
        String dates = booking.getStartDate() + " to " + booking.getEndDate();
        String body = templateService.compileBookingAcceptedTemplate(
                booking.getRenter().getFullName(),
                booking.getEquipment().getTitle(),
                dates,
                booking.getTotalPrice().toString()
        );
        emailService.sendHtmlEmail(booking.getRenter().getEmail(), "RentTech: Your Booking Request Was Accepted!", body);
    }

    public void sendBookingRejected(Booking booking) {
        String dates = booking.getStartDate() + " to " + booking.getEndDate();
        String body = templateService.compileBookingRejectedTemplate(
                booking.getRenter().getFullName(),
                booking.getEquipment().getTitle(),
                dates
        );
        emailService.sendHtmlEmail(booking.getRenter().getEmail(), "RentTech: Booking Request Declined", body);
    }

    public void sendBookingCancelled(Booking booking, User initiator) {
        String dates = booking.getStartDate() + " to " + booking.getEndDate();
        
        // Notify Renter
        String renterBody = templateService.compileBookingCancelledTemplate(
                booking.getRenter().getFullName(),
                initiator.getId().equals(booking.getRenter().getId()) ? "renter" : "owner",
                booking.getEquipment().getTitle(),
                dates
        );
        emailService.sendHtmlEmail(booking.getRenter().getEmail(), "RentTech: Booking Reservation Cancelled", renterBody);

        // Notify Owner
        String ownerBody = templateService.compileBookingCancelledTemplate(
                booking.getOwner().getFullName(),
                initiator.getId().equals(booking.getRenter().getId()) ? "renter" : "owner",
                booking.getEquipment().getTitle(),
                dates
        );
        emailService.sendHtmlEmail(booking.getOwner().getEmail(), "RentTech: Booking Reservation Cancelled", ownerBody);
    }

    public void sendKYCApproved(User user) {
        String body = templateService.compileKYCApprovedTemplate(user.getFullName());
        emailService.sendHtmlEmail(user.getEmail(), "RentTech: KYC Verification Approved!", body);
    }

    public void sendKYCRejected(User user, String reason) {
        String body = templateService.compileKYCRejectedTemplate(user.getFullName(), reason);
        emailService.sendHtmlEmail(user.getEmail(), "RentTech: KYC Verification Declined", body);
    }

    public void sendPaymentSuccess(Payment payment) {
        String body = templateService.compilePaymentSuccessTemplate(
                payment.getPayer().getFullName(),
                payment.getTransactionReference(),
                payment.getAmount().toString(),
                payment.getSecurityDeposit().toString(),
                payment.getBooking().getEquipment().getTitle()
        );
        emailService.sendHtmlEmail(payment.getPayer().getEmail(), "RentTech: Payment Confirmed!", body);
    }

    public void sendDepositRefunded(Payment payment) {
        String body = templateService.compileDepositRefundedTemplate(
                payment.getPayer().getFullName(),
                payment.getSecurityDeposit().toString(),
                payment.getBooking().getEquipment().getTitle()
        );
        emailService.sendHtmlEmail(payment.getPayer().getEmail(), "RentTech: Security Deposit Refunded", body);
    }

    public void sendSuspensionEmail(User user) {
        String body = templateService.compileSuspensionTemplate(user.getFullName());
        emailService.sendHtmlEmail(user.getEmail(), "RentTech: Account Suspended", body);
    }
}
