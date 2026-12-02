package com.renttech.modules.email.template;

import java.util.List;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
public class EmailTemplateService {

    @Value("${renttech.frontend.url:http://localhost:5173}")
    private String frontendUrl;

    public String buildBaseTemplate(String title, String contentHtml, String actionText, String actionUrl) {
        String ctaButton = "";
        if (actionText != null && actionUrl != null && !actionText.isBlank() && !actionUrl.isBlank()) {
            ctaButton = "<div style=\"text-align: center; margin: 30px 0;\">" +
                    "  <a href=\"" + actionUrl + "\" style=\"background-color: #2563eb; color: #ffffff; text-decoration: none; padding: 12px 28px; border-radius: 8px; font-weight: bold; font-size: 14px; display: inline-block; box-shadow: 0 4px 10px rgba(37, 99, 235, 0.2); transition: all 0.2s;\">" +
                    actionText + "</a>" +
                    "</div>";
        }

        return "<!DOCTYPE html>" +
                "<html>" +
                "<head>" +
                "  <meta charset=\"UTF-8\">" +
                "  <meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\">" +
                "  <title>" + title + "</title>" +
                "  <style>" +
                "    body { font-family: 'Outfit', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f8fafc; color: #334155; margin: 0; padding: 0; -webkit-font-smoothing: antialiased; }" +
                "    .wrapper { width: 100%; table-layout: fixed; background-color: #f8fafc; padding: 40px 0; }" +
                "    .container { max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 16px; border: 1px border-slate-100; box-shadow: 0 4px 20px rgba(15, 23, 42, 0.03); overflow: hidden; }" +
                "    .header { background: linear-gradient(135deg, #1e3a8a, #2563eb); padding: 32px; text-align: center; }" +
                "    .logo { color: #ffffff; font-size: 24px; font-weight: 800; letter-spacing: -0.5px; margin: 0 0 8px 0; font-family: sans-serif; }" +
                "    .logo span { color: #38bdf8; }" +
                "    .header-title { color: #ffffff; font-size: 18px; font-weight: 600; margin: 0; opacity: 0.9; text-transform: uppercase; letter-spacing: 1px; }" +
                "    .content { padding: 40px 32px; font-size: 16px; line-height: 1.6; color: #475569; }" +
                "    .content p { margin: 0 0 16px 0; }" +
                "    .content h2 { color: #0f172a; font-size: 20px; font-weight: 700; margin: 0 0 16px 0; }" +
                "    .footer { background-color: #f1f5f9; padding: 24px; text-align: center; font-size: 13px; color: #64748b; border-top: 1px solid #e2e8f0; }" +
                "    .footer a { color: #2563eb; text-decoration: none; font-weight: 600; }" +
                "    .highlight-box { background-color: #f8fafc; border-left: 4px solid #2563eb; padding: 16px; border-radius: 4px; margin: 20px 0; }" +
                "  </style>" +
                "</head>" +
                "<body>" +
                "  <div class=\"wrapper\">" +
                "    <div class=\"container\">" +
                "      <div class=\"header\">" +
                "        <div class=\"logo\">Rent<span>Tech</span></div>" +
                "        <div class=\"header-title\">" + title + "</div>" +
                "      </div>" +
                "      <div class=\"content\">" +
                contentHtml +
                ctaButton +
                "      </div>" +
                "      <div class=\"footer\">" +
                "        <p>Need help? Contact our support at <a href=\"mailto:support@renttech.com\">support@renttech.com</a></p>" +
                "        <p style=\"margin-top: 8px; font-size: 12px;\">&copy; " + java.time.Year.now().getValue() + " RentTech Placement Edition. All rights reserved.</p>" +
                "      </div>" +
                "    </div>" +
                "  </div>" +
                "</body>" +
                "</html>";
    }

    // 1. Welcome Template
    public String compileWelcomeTemplate(String userName) {
        String html = "<h2>Welcome to RentTech, " + userName + "!</h2>" +
                "<p>We're thrilled to have you join our peer-to-peer technology equipment rental marketplace.</p>" +
                "<p>To get started with listing your own gear or renting cameras, lenses, gaming gear, or audio devices from verified owners, please complete your profile setup.</p>" +
                "<div class=\"highlight-box\">" +
                "  <strong>Getting Started Guide:</strong><br/>" +
                "  1. Submit your identity documents for KYC approval.<br/>" +
                "  2. List your unused tech equipment to start earning passive income.<br/>" +
                "  3. Search for available local equipment in Coimbatore." +
                "</div>" +
                "<p>Thank you for choosing RentTech!</p>";
        return buildBaseTemplate("Welcome to RentTech", html, "Verify KYC Status", frontendUrl + "/kyc/status");
    }

    // 2. Booking Created Template
    public String compileBookingCreatedTemplate(String ownerName, String renterName, String equipTitle, String dates, String price) {
        String html = "<h2>New Rental Request, " + ownerName + "!</h2>" +
                "<p>Great news! Renter <strong>" + renterName + "</strong> has submitted a rental request for your listing: <strong>" + equipTitle + "</strong>.</p>" +
                "<div class=\"highlight-box\">" +
                "  <strong>Request Summary:</strong><br/>" +
                "  • <strong>Equipment:</strong> " + equipTitle + "<br/>" +
                "  • <strong>Duration:</strong> " + dates + "<br/>" +
                "  • <strong>Total Earnings:</strong> ₹" + price + "" +
                "</div>" +
                "<p>Please review this request in your owner dashboard to accept or decline the reservation. Renters appreciate a quick response!</p>";
        return buildBaseTemplate("New Booking Request", html, "Review Booking Request", frontendUrl + "/booking-requests");
    }

    // 3. Booking Accepted Template
    public String compileBookingAcceptedTemplate(String renterName, String equipTitle, String dates, String price) {
        String html = "<h2>Your Booking Request Was Accepted!</h2>" +
                "<p>Hello " + renterName + ", your rental reservation request for <strong>" + equipTitle + "</strong> has been approved by the equipment owner.</p>" +
                "<div class=\"highlight-box\">" +
                "  <strong>Reservation Confirmation:</strong><br/>" +
                "  • <strong>Equipment:</strong> " + equipTitle + "<br/>" +
                "  • <strong>Rental Dates:</strong> " + dates + "<br/>" +
                "  • <strong>Grand Total:</strong> ₹" + price + "" +
                "</div>" +
                "<p>Please proceed to complete the payment to lock in your booking. Note that your reservation is only finalized once payment is successfully received.</p>";
        return buildBaseTemplate("Booking Accepted", html, "Complete Secure Checkout", frontendUrl + "/my-bookings");
    }

    // 4. Booking Rejected Template
    public String compileBookingRejectedTemplate(String renterName, String equipTitle, String dates) {
        String html = "<h2>Booking Request Declined</h2>" +
                "<p>Hello " + renterName + ", we regret to inform you that the owner was unable to accommodate your booking request for <strong>" + equipTitle + "</strong> on the requested dates (" + dates + ").</p>" +
                "<p>No charges have been made to your account. Feel free to browse similar listings in Coimbatore to find an alternative.</p>";
        return buildBaseTemplate("Booking Request Declined", html, "Browse Marketplace", frontendUrl + "/browse");
    }

    // 5. Booking Cancelled Template
    public String compileBookingCancelledTemplate(String name, String role, String equipTitle, String dates) {
        String html = "<h2>Booking Reservation Cancelled</h2>" +
                "<p>Hello " + name + ", the booking for <strong>" + equipTitle + "</strong> (" + dates + ") has been successfully cancelled by the " + role + ".</p>" +
                "<p>Refund procedures, if applicable according to our policy guidelines, will be initiated automatically.</p>";
        return buildBaseTemplate("Booking Cancelled", html, "View Bookings", frontendUrl + "/my-bookings");
    }

    // 6. KYC Approved Template
    public String compileKYCApprovedTemplate(String userName) {
        String html = "<h2>Identity Verification Approved!</h2>" +
                "<p>Congratulations, " + userName + "! Your KYC verification request has been successfully reviewed and approved.</p>" +
                "<p>Your profile is now verified, unlocking full access to the platform:</p>" +
                "<div class=\"highlight-box\">" +
                "  ✓ List technology equipment for rent.<br/>" +
                "  ✓ Create bookings for premium camera gear, consoles, and laptops.<br/>" +
                "  ✓ Receive automated payouts for completed rentals." +
                "</div>" +
                "<p>Happy renting!</p>";
        return buildBaseTemplate("KYC Approved", html, "Create Listing", frontendUrl + "/equipment/create");
    }

    // 7. KYC Rejected Template
    public String compileKYCRejectedTemplate(String userName, String reason) {
        String html = "<h2>Identity Verification Declined</h2>" +
                "<p>Hello " + userName + ", we were unable to approve your KYC verification request during our compliance check.</p>" +
                "<div class=\"highlight-box\" style=\"border-left-color: #ef4444; background-color: #fef2f2; color: #991b1b;\">" +
                "  <strong>Reason for Rejection:</strong><br/>" +
                "  " + reason + "" +
                "</div>" +
                "<p>Please log in and resubmit your details with clear, high-quality images of the requested identification documents to unlock your account features.</p>";
        return buildBaseTemplate("KYC Rejected", html, "Resubmit KYC Verification", frontendUrl + "/kyc/submit");
    }

    // 8. Payment Success Template
    public String compilePaymentSuccessTemplate(String userName, String txRef, String amount, String securityDeposit, String equipTitle) {
        String html = "<h2>Payment Confirmed!</h2>" +
                "<p>Hello " + userName + ", we've successfully processed your payment for <strong>" + equipTitle + "</strong>.</p>" +
                "<div class=\"highlight-box\">" +
                "  <strong>Payment Breakdown:</strong><br/>" +
                "  • <strong>Rental Charge:</strong> ₹" + amount + "<br/>" +
                "  • <strong>Refundable Security Deposit:</strong> ₹" + securityDeposit + "<br/>" +
                "  • <strong>Transaction Ref:</strong> " + txRef + "" +
                "</div>" +
                "<p>Your booking is now officially confirmed. You can reach out to the owner in the RentTech chat box to coordinate pick-up and drop-off logistics.</p>";
        return buildBaseTemplate("Payment Success", html, "View Invoice Details", frontendUrl + "/payments/my");
    }

    // 9. Deposit Refunded Template
    public String compileDepositRefundedTemplate(String userName, String amount, String equipTitle) {
        String html = "<h2>Security Deposit Refunded</h2>" +
                "<p>Hello " + userName + ", the platform administrator has successfully processed the refund for your security deposit of <strong>₹" + amount + "</strong> for the rental of <strong>" + equipTitle + "</strong>.</p>" +
                "<p>The funds should reflect in your source account within 3-5 business days depending on your banking provider.</p>";
        return buildBaseTemplate("Security Deposit Refunded", html, "View Payments History", frontendUrl + "/payments/my");
    }

    // 10. Suspension Email Template
    public String compileSuspensionTemplate(String userName) {
        String html = "<h2>Account Suspended</h2>" +
                "<p>Hello " + userName + ", we regret to inform you that your RentTech account has been suspended by the platform administrator.</p>" +
                "<p>This action was taken due to suspicious platform operations, multiple booking cancellations, policy violations, or repeated payment failures.</p>" +
                "<div class=\"highlight-box\" style=\"border-left-color: #ef4444; background-color: #fef2f2; color: #991b1b;\">" +
                "  <strong>Policy Notice:</strong><br/>" +
                "  While suspended, you will not be able to log in, create listings, request bookings, or chat with other users." +
                "</div>" +
                "<p>If you believe this is an error, please reach out to compliance at support@renttech.com.</p>";
        return buildBaseTemplate("Account Suspended", html, null, null);
    }

    // 11. Admin KYC Alert Template
    public String compileAdminKycAlertTemplate(String userName, String docType, String docNum) {
        String html = "<h2>New KYC Application Submitted</h2>" +
                "<p>A user has submitted a new identity document for review. Compliance verification is required.</p>" +
                "<div class=\"highlight-box\">" +
                "  <strong>Applicant Details:</strong><br/>" +
                "  • <strong>Name:</strong> " + userName + "<br/>" +
                "  • <strong>Document Type:</strong> " + docType + "<br/>" +
                "  • <strong>Document Number:</strong> " + docNum + "" +
                "</div>" +
                "<p>Please log in to the admin panel dashboard and complete the document verification audit.</p>";
        return buildBaseTemplate("Admin: KYC Verification Pending", html, "Open KYC Verification", frontendUrl + "/admin");
    }

    // 12. High Risk User Alert Template
    public String compileHighRiskAlertTemplate(String userName, List<String> reasons) {
        StringBuilder reasonList = new StringBuilder();
        for (String r : reasons) {
            reasonList.append("<li>").append(r).append("</li>");
        }

        String html = "<h2>Suspicious User Activity Alert</h2>" +
                "<p>The platform risk engine has flagged user <strong>" + userName + "</strong> as a potential concern.</p>" +
                "<div class=\"highlight-box\" style=\"border-left-color: #f59e0b; background-color: #fffbeb; color: #b45309;\">" +
                "  <strong>Risk Assessment Trigger Reasons:</strong><br/>" +
                "  <ul style=\"margin: 8px 0 0 16px; padding: 0;\">" +
                reasonList +
                "  </ul>" +
                "</div>" +
                "<p>Please review this user's platform transaction activities inside the User Investigation portal immediately.</p>";
        return buildBaseTemplate("Admin: User Activity Flagged", html, "Investigate Profile", frontendUrl + "/admin");
    }

    // 13. Investigation Alert Template
    public String compileInvestigationAlertTemplate(String userName, String reason) {
        String html = "<h2>Manual Investigation Required</h2>" +
                "<p>User <strong>" + userName + "</strong> requires manual review.</p>" +
                "<div class=\"highlight-box\" style=\"border-left-color: #f59e0b; background-color: #fffbeb; color: #b45309;\">" +
                "  <strong>Context Note:</strong><br/>" +
                "  " + reason + "" +
                "</div>" +
                "<p>Open the user investigation page to audit booking history, payment transactions, and KYC details.</p>";
        return buildBaseTemplate("Admin: Investigation Alert", html, "Investigate Profile", frontendUrl + "/admin");
    }

    // 14. Critical Error Template
    public String compileCriticalErrorTemplate(String description) {
        String html = "<h2>Critical System Alert</h2>" +
                "<p>The platform monitoring engine has intercepted an operational error.</p>" +
                "<div class=\"highlight-box\" style=\"border-left-color: #ef4444; background-color: #fef2f2; color: #991b1b;\">" +
                "  <strong>Error Details:</strong><br/>" +
                "  " + description + "" +
                "</div>" +
                "<p>Please review server status and logs to isolate the issue.</p>";
        return buildBaseTemplate("Admin: Critical System Alert", html, null, null);
    }

    // 15. Daily Summary Template
    public String compileDailySummaryTemplate(
            int newUsers, int pendingKyc, int approvedKyc, int rejectedKyc,
            int bookingsCount, String paymentsVolume, int failedPayments,
            int suspendedCount, int flaggedCount, int highRiskCount
    ) {
        String html = "<h2>Daily Platform Activity Summary</h2>" +
                "<p>Here is your operational snapshot for today:</p>" +
                "<table style=\"width: 100%; border-collapse: collapse; margin: 20px 0; font-size: 14px;\">" +
                "  <tr style=\"background-color: #f8fafc;\">" +
                "    <td style=\"padding: 10px; border: 1px solid #e2e8f0; font-weight: bold; width: 60%;\">New Registrations</td>" +
                "    <td style=\"padding: 10px; border: 1px solid #e2e8f0; text-align: right;\">" + newUsers + "</td>" +
                "  </tr>" +
                "  <tr>" +
                "    <td style=\"padding: 10px; border: 1px solid #e2e8f0; font-weight: bold;\">Pending KYC Applications</td>" +
                "    <td style=\"padding: 10px; border: 1px solid #e2e8f0; text-align: right; color: #d97706;\">" + pendingKyc + "</td>" +
                "  </tr>" +
                "  <tr style=\"background-color: #f8fafc;\">" +
                "    <td style=\"padding: 10px; border: 1px solid #e2e8f0; font-weight: bold;\">KYC Approvals / Rejections</td>" +
                "    <td style=\"padding: 10px; border: 1px solid #e2e8f0; text-align: right;\">" + approvedKyc + " / " + rejectedKyc + "</td>" +
                "  </tr>" +
                "  <tr>" +
                "    <td style=\"padding: 10px; border: 1px solid #e2e8f0; font-weight: bold;\">New Rental Bookings</td>" +
                "    <td style=\"padding: 10px; border: 1px solid #e2e8f0; text-align: right;\">" + bookingsCount + "</td>" +
                "  </tr>" +
                "  <tr style=\"background-color: #f8fafc;\">" +
                "    <td style=\"padding: 10px; border: 1px solid #e2e8f0; font-weight: bold;\">Success Payout Volume</td>" +
                "    <td style=\"padding: 10px; border: 1px solid #e2e8f0; text-align: right; color: #16a34a; font-weight: bold;\">₹" + paymentsVolume + "</td>" +
                "  </tr>" +
                "  <tr>" +
                "    <td style=\"padding: 10px; border: 1px solid #e2e8f0; font-weight: bold;\">Failed Transactions</td>" +
                "    <td style=\"padding: 10px; border: 1px solid #e2e8f0; text-align: right; color: #dc2626;\">" + failedPayments + "</td>" +
                "  </tr>" +
                "  <tr style=\"background-color: #f8fafc;\">" +
                "    <td style=\"padding: 10px; border: 1px solid #e2e8f0; font-weight: bold;\">Suspended User Accounts</td>" +
                "    <td style=\"padding: 10px; border: 1px solid #e2e8f0; text-align: right;\">" + suspendedCount + "</td>" +
                "  </tr>" +
                "  <tr>" +
                "    <td style=\"padding: 10px; border: 1px solid #e2e8f0; font-weight: bold;\">Flagged / High Risk Users</td>" +
                "    <td style=\"padding: 10px; border: 1px solid #e2e8f0; text-align: right; color: #dc2626; font-weight: bold;\">" + flaggedCount + " / " + highRiskCount + "</td>" +
                "  </tr>" +
                "</table>" +
                "<p>Please review complete metrics and user profiles on the administrator monitoring dashboard.</p>";
        return buildBaseTemplate("Admin: Daily Platform Summary", html, "Open Admin Panel", frontendUrl + "/admin");
    }
}
