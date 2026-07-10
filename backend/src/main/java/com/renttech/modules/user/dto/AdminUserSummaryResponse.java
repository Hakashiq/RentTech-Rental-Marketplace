package com.renttech.modules.user.dto;

import java.time.LocalDateTime;
import java.util.List;

public class AdminUserSummaryResponse {
    private Long id;
    private String fullName;
    private String email;
    private String role;
    private String kycStatus;
    private String accountStatus;
    private LocalDateTime createdAt;
    private LocalDateTime lastLoginAt;
    private long totalEquipment;
    private long totalBookings;
    private double averageRating;
    private String riskLevel;
    private List<String> riskReasons;

    public AdminUserSummaryResponse() {}

    public AdminUserSummaryResponse(Long id, String fullName, String email, String role, String kycStatus,
                                    String accountStatus, LocalDateTime createdAt, LocalDateTime lastLoginAt,
                                    long totalEquipment, long totalBookings, double averageRating,
                                    String riskLevel, List<String> riskReasons) {
        this.id = id;
        this.fullName = fullName;
        this.email = email;
        this.role = role;
        this.kycStatus = kycStatus;
        this.accountStatus = accountStatus;
        this.createdAt = createdAt;
        this.lastLoginAt = lastLoginAt;
        this.totalEquipment = totalEquipment;
        this.totalBookings = totalBookings;
        this.averageRating = averageRating;
        this.riskLevel = riskLevel;
        this.riskReasons = riskReasons;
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

    public String getKycStatus() {
        return kycStatus;
    }

    public void setKycStatus(String kycStatus) {
        this.kycStatus = kycStatus;
    }

    public String getAccountStatus() {
        return accountStatus;
    }

    public void setAccountStatus(String accountStatus) {
        this.accountStatus = accountStatus;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public LocalDateTime getLastLoginAt() {
        return lastLoginAt;
    }

    public void setLastLoginAt(LocalDateTime lastLoginAt) {
        this.lastLoginAt = lastLoginAt;
    }

    public long getTotalEquipment() {
        return totalEquipment;
    }

    public void setTotalEquipment(long totalEquipment) {
        this.totalEquipment = totalEquipment;
    }

    public long getTotalBookings() {
        return totalBookings;
    }

    public void setTotalBookings(long totalBookings) {
        this.totalBookings = totalBookings;
    }

    public double getAverageRating() {
        return averageRating;
    }

    public void setAverageRating(double averageRating) {
        this.averageRating = averageRating;
    }

    public String getRiskLevel() {
        return riskLevel;
    }

    public void setRiskLevel(String riskLevel) {
        this.riskLevel = riskLevel;
    }

    public List<String> getRiskReasons() {
        return riskReasons;
    }

    public void setRiskReasons(List<String> riskReasons) {
        this.riskReasons = riskReasons;
    }
}
