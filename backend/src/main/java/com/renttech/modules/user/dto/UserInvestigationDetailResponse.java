package com.renttech.modules.user.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public class UserInvestigationDetailResponse {
    private ProfileInfo profile;
    private EquipmentStats equipmentStats;
    private List<EquipmentSummary> equipmentList;
    private List<BookingSummary> bookings;
    private List<PaymentSummary> payments;
    private ReviewStats reviewStats;
    private List<ReviewSummary> reviewsReceived;
    private List<ReviewSummary> reviewsGiven;
    private List<NotificationSummary> notifications;
    private List<TimelineEvent> timeline;
    private RiskReport riskReport;

    public UserInvestigationDetailResponse() {}

    public UserInvestigationDetailResponse(ProfileInfo profile, EquipmentStats equipmentStats,
                                          List<EquipmentSummary> equipmentList, List<BookingSummary> bookings,
                                          List<PaymentSummary> payments, ReviewStats reviewStats,
                                          List<ReviewSummary> reviewsReceived, List<ReviewSummary> reviewsGiven,
                                          List<NotificationSummary> notifications, List<TimelineEvent> timeline,
                                          RiskReport riskReport) {
        this.profile = profile;
        this.equipmentStats = equipmentStats;
        this.equipmentList = equipmentList;
        this.bookings = bookings;
        this.payments = payments;
        this.reviewStats = reviewStats;
        this.reviewsReceived = reviewsReceived;
        this.reviewsGiven = reviewsGiven;
        this.notifications = notifications;
        this.timeline = timeline;
        this.riskReport = riskReport;
    }

    // Getters/Setters
    public ProfileInfo getProfile() { return profile; }
    public void setProfile(ProfileInfo profile) { this.profile = profile; }

    public EquipmentStats getEquipmentStats() { return equipmentStats; }
    public void setEquipmentStats(EquipmentStats equipmentStats) { this.equipmentStats = equipmentStats; }

    public List<EquipmentSummary> getEquipmentList() { return equipmentList; }
    public void setEquipmentList(List<EquipmentSummary> equipmentList) { this.equipmentList = equipmentList; }

    public List<BookingSummary> getBookings() { return bookings; }
    public void setBookings(List<BookingSummary> bookings) { this.bookings = bookings; }

    public List<PaymentSummary> getPayments() { return payments; }
    public void setPayments(List<PaymentSummary> payments) { this.payments = payments; }

    public ReviewStats getReviewStats() { return reviewStats; }
    public void setReviewStats(ReviewStats reviewStats) { this.reviewStats = reviewStats; }

    public List<ReviewSummary> getReviewsReceived() { return reviewsReceived; }
    public void setReviewsReceived(List<ReviewSummary> reviewsReceived) { this.reviewsReceived = reviewsReceived; }

    public List<ReviewSummary> getReviewsGiven() { return reviewsGiven; }
    public void setReviewsGiven(List<ReviewSummary> reviewsGiven) { this.reviewsGiven = reviewsGiven; }

    public List<NotificationSummary> getNotifications() { return notifications; }
    public void setNotifications(List<NotificationSummary> notifications) { this.notifications = notifications; }

    public List<TimelineEvent> getTimeline() { return timeline; }
    public void setTimeline(List<TimelineEvent> timeline) { this.timeline = timeline; }

    public RiskReport getRiskReport() { return riskReport; }
    public void setRiskReport(RiskReport riskReport) { this.riskReport = riskReport; }

    // Nested structures
    public static class ProfileInfo {
        public Long id;
        public String fullName;
        public String email;
        public String phone;
        public String role;
        public String kycStatus;
        public String accountStatus;
        public LocalDateTime createdAt;
        public LocalDateTime lastLoginAt;
    }

    public static class EquipmentStats {
        public long totalListings;
        public long available;
        public long rented;
        public long deleted;
    }

    public static class EquipmentSummary {
        public Long id;
        public String title;
        public String category;
        public BigDecimal dailyRentalPrice;
        public String availabilityStatus;
        public boolean deleted;
    }

    public static class BookingSummary {
        public Long id;
        public Long equipmentId;
        public String equipmentTitle;
        public String ownerName;
        public String renterName;
        public LocalDate startDate;
        public LocalDate endDate;
        public String bookingStatus;
        public String paymentStatus;
    }

    public static class PaymentSummary {
        public String transactionReference;
        public String invoiceNumber;
        public BigDecimal amount;
        public BigDecimal deposit;
        public String status;
        public LocalDateTime paymentDate;
    }

    public static class ReviewStats {
        public double averageRating;
        public long totalReviews;
    }

    public static class ReviewSummary {
        public Long id;
        public String reviewerName;
        public String revieweeName;
        public int rating;
        public String comment;
        public LocalDateTime createdAt;
    }

    public static class NotificationSummary {
        public Long id;
        public String message;
        public boolean read;
        public LocalDateTime createdAt;
    }

    public static class TimelineEvent {
        public String title;
        public String description;
        public LocalDateTime timestamp;
        public String type; // e.g. "REGISTRATION", "KYC", "EQUIPMENT", "BOOKING", "PAYMENT", "REVIEW"

        public TimelineEvent() {}
        public TimelineEvent(String title, String description, LocalDateTime timestamp, String type) {
            this.title = title;
            this.description = description;
            this.timestamp = timestamp;
            this.type = type;
        }

        public LocalDateTime getTimestamp() {
            return timestamp;
        }
    }

    public static class RiskReport {
        public String riskLevel;
        public List<String> reasons;

        public RiskReport() {}
        public RiskReport(String riskLevel, List<String> reasons) {
            this.riskLevel = riskLevel;
            this.reasons = reasons;
        }
    }
}
