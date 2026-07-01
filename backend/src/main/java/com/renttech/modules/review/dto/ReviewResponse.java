package com.renttech.modules.review.dto;

import java.time.LocalDateTime;

public class ReviewResponse {
    private Long id;
    private Long bookingId;
    private Long equipmentId;
    private String equipmentTitle;
    private Long reviewerId;
    private String reviewerName;
    private String reviewerEmail;
    private Long revieweeId;
    private String revieweeName;
    private String revieweeEmail;
    private int rating;
    private String comment;
    private LocalDateTime createdAt;

    public ReviewResponse() {}

    public ReviewResponse(Long id, Long bookingId, Long equipmentId, String equipmentTitle, Long reviewerId,
                          String reviewerName, String reviewerEmail, Long revieweeId, String revieweeName,
                          String revieweeEmail, int rating, String comment, LocalDateTime createdAt) {
        this.id = id;
        this.bookingId = bookingId;
        this.equipmentId = equipmentId;
        this.equipmentTitle = equipmentTitle;
        this.reviewerId = reviewerId;
        this.reviewerName = reviewerName;
        this.reviewerEmail = reviewerEmail;
        this.revieweeId = revieweeId;
        this.revieweeName = revieweeName;
        this.revieweeEmail = revieweeEmail;
        this.rating = rating;
        this.comment = comment;
        this.createdAt = createdAt;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getBookingId() {
        return bookingId;
    }

    public void setBookingId(Long bookingId) {
        this.bookingId = bookingId;
    }

    public Long getEquipmentId() {
        return equipmentId;
    }

    public void setEquipmentId(Long equipmentId) {
        this.equipmentId = equipmentId;
    }

    public String getEquipmentTitle() {
        return equipmentTitle;
    }

    public void setEquipmentTitle(String equipmentTitle) {
        this.equipmentTitle = equipmentTitle;
    }

    public Long getReviewerId() {
        return reviewerId;
    }

    public void setReviewerId(Long reviewerId) {
        this.reviewerId = reviewerId;
    }

    public String getReviewerName() {
        return reviewerName;
    }

    public void setReviewerName(String reviewerName) {
        this.reviewerName = reviewerName;
    }

    public String getReviewerEmail() {
        return reviewerEmail;
    }

    public void setReviewerEmail(String reviewerEmail) {
        this.reviewerEmail = reviewerEmail;
    }

    public Long getRevieweeId() {
        return revieweeId;
    }

    public void setRevieweeId(Long revieweeId) {
        this.revieweeId = revieweeId;
    }

    public String getRevieweeName() {
        return revieweeName;
    }

    public void setRevieweeName(String revieweeName) {
        this.revieweeName = revieweeName;
    }

    public String getRevieweeEmail() {
        return revieweeEmail;
    }

    public void setRevieweeEmail(String revieweeEmail) {
        this.revieweeEmail = revieweeEmail;
    }

    public int getRating() {
        return rating;
    }

    public void setRating(int rating) {
        this.rating = rating;
    }

    public String getComment() {
        return comment;
    }

    public void setComment(String comment) {
        this.comment = comment;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    // Builder
    public static ReviewResponseBuilder builder() {
        return new ReviewResponseBuilder();
    }

    public static class ReviewResponseBuilder {
        private Long id;
        private Long bookingId;
        private Long equipmentId;
        private String equipmentTitle;
        private Long reviewerId;
        private String reviewerName;
        private String reviewerEmail;
        private Long revieweeId;
        private String revieweeName;
        private String revieweeEmail;
        private int rating;
        private String comment;
        private LocalDateTime createdAt;

        public ReviewResponseBuilder id(Long id) {
            this.id = id;
            return this;
        }

        public ReviewResponseBuilder bookingId(Long bookingId) {
            this.bookingId = bookingId;
            return this;
        }

        public ReviewResponseBuilder equipmentId(Long equipmentId) {
            this.equipmentId = equipmentId;
            return this;
        }

        public ReviewResponseBuilder equipmentTitle(String equipmentTitle) {
            this.equipmentTitle = equipmentTitle;
            return this;
        }

        public ReviewResponseBuilder reviewerId(Long reviewerId) {
            this.reviewerId = reviewerId;
            return this;
        }

        public ReviewResponseBuilder reviewerName(String reviewerName) {
            this.reviewerName = reviewerName;
            return this;
        }

        public ReviewResponseBuilder reviewerEmail(String reviewerEmail) {
            this.reviewerEmail = reviewerEmail;
            return this;
        }

        public ReviewResponseBuilder revieweeId(Long revieweeId) {
            this.revieweeId = revieweeId;
            return this;
        }

        public ReviewResponseBuilder revieweeName(String revieweeName) {
            this.revieweeName = revieweeName;
            return this;
        }

        public ReviewResponseBuilder revieweeEmail(String revieweeEmail) {
            this.revieweeEmail = revieweeEmail;
            return this;
        }

        public ReviewResponseBuilder rating(int rating) {
            this.rating = rating;
            return this;
        }

        public ReviewResponseBuilder comment(String comment) {
            this.comment = comment;
            return this;
        }

        public ReviewResponseBuilder createdAt(LocalDateTime createdAt) {
            this.createdAt = createdAt;
            return this;
        }

        public ReviewResponse build() {
            return new ReviewResponse(id, bookingId, equipmentId, equipmentTitle, reviewerId, reviewerName,
                    reviewerEmail, revieweeId, revieweeName, revieweeEmail, rating, comment, createdAt);
        }
    }
}
