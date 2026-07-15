package com.renttech.modules.user.dto;

public class UserResponse {
    private Long id;
    private String fullName;
    private String email;
    private String role;
    private double averageRating;
    private int totalReviews;
    private boolean kycVerified;

    public UserResponse() {}

    public UserResponse(Long id, String fullName, String email, String role, double averageRating, int totalReviews, boolean kycVerified) {
        this.id = id;
        this.fullName = fullName;
        this.email = email;
        this.role = role;
        this.averageRating = averageRating;
        this.totalReviews = totalReviews;
        this.kycVerified = kycVerified;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getFullName() {
        return fullName;
    }

    public void setFullName(String fullName) {
        this.fullName = fullName;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getRole() {
        return role;
    }

    public void setRole(String role) {
        this.role = role;
    }

    public double getAverageRating() {
        return averageRating;
    }

    public void setAverageRating(double averageRating) {
        this.averageRating = averageRating;
    }

    public int getTotalReviews() {
        return totalReviews;
    }

    public void setTotalReviews(int totalReviews) {
        this.totalReviews = totalReviews;
    }

    public boolean isKycVerified() {
        return kycVerified;
    }

    public void setKycVerified(boolean kycVerified) {
        this.kycVerified = kycVerified;
    }

    // Standard Builder Pattern
    public static UserResponseBuilder builder() {
        return new UserResponseBuilder();
    }

    public static class UserResponseBuilder {
        private Long id;
        private String fullName;
        private String email;
        private String role;
        private double averageRating;
        private int totalReviews;
        private boolean kycVerified;

        public UserResponseBuilder id(Long id) {
            this.id = id;
            return this;
        }

        public UserResponseBuilder fullName(String fullName) {
            this.fullName = fullName;
            return this;
        }

        public UserResponseBuilder email(String email) {
            this.email = email;
            return this;
        }

        public UserResponseBuilder role(String role) {
            this.role = role;
            return this;
        }

        public UserResponseBuilder averageRating(double averageRating) {
            this.averageRating = averageRating;
            return this;
        }

        public UserResponseBuilder totalReviews(int totalReviews) {
            this.totalReviews = totalReviews;
            return this;
        }

        public UserResponseBuilder kycVerified(boolean kycVerified) {
            this.kycVerified = kycVerified;
            return this;
        }

        public UserResponse build() {
            return new UserResponse(id, fullName, email, role, averageRating, totalReviews, kycVerified);
        }
    }
}
