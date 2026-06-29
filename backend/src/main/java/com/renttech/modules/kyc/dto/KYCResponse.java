package com.renttech.modules.kyc.dto;

import java.time.LocalDateTime;

public class KYCResponse {
    private Long id;
    private Long userId;
    private String userEmail;
    private String userFullName;
    private String documentType;
    private String documentNumber;
    private String documentFrontPath;
    private String documentBackPath;
    private String selfiePath;
    private String status;
    private String rejectionReason;
    private LocalDateTime submittedAt;
    private LocalDateTime reviewedAt;
    private String reviewedByEmail;

    public KYCResponse() {}

    public KYCResponse(Long id, Long userId, String userEmail, String userFullName, String documentType,
                       String documentNumber, String documentFrontPath, String documentBackPath, String selfiePath,
                       String status, String rejectionReason, LocalDateTime submittedAt, LocalDateTime reviewedAt,
                       String reviewedByEmail) {
        this.id = id;
        this.userId = userId;
        this.userEmail = userEmail;
        this.userFullName = userFullName;
        this.documentType = documentType;
        this.documentNumber = documentNumber;
        this.documentFrontPath = documentFrontPath;
        this.documentBackPath = documentBackPath;
        this.selfiePath = selfiePath;
        this.status = status;
        this.rejectionReason = rejectionReason;
        this.submittedAt = submittedAt;
        this.reviewedAt = reviewedAt;
        this.reviewedByEmail = reviewedByEmail;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getUserId() {
        return userId;
    }

    public void setUserId(Long userId) {
        this.userId = userId;
    }

    public String getUserEmail() {
        return userEmail;
    }

    public void setUserEmail(String userEmail) {
        this.userEmail = userEmail;
    }

    public String getUserFullName() {
        return userFullName;
    }

    public void setUserFullName(String userFullName) {
        this.userFullName = userFullName;
    }

    public String getDocumentType() {
        return documentType;
    }

    public void setDocumentType(String documentType) {
        this.documentType = documentType;
    }

    public String getDocumentNumber() {
        return documentNumber;
    }

    public void setDocumentNumber(String documentNumber) {
        this.documentNumber = documentNumber;
    }

    public String getDocumentFrontPath() {
        return documentFrontPath;
    }

    public void setDocumentFrontPath(String documentFrontPath) {
        this.documentFrontPath = documentFrontPath;
    }

    public String getDocumentBackPath() {
        return documentBackPath;
    }

    public void setDocumentBackPath(String documentBackPath) {
        this.documentBackPath = documentBackPath;
    }

    public String getSelfiePath() {
        return selfiePath;
    }

    public void setSelfiePath(String selfiePath) {
        this.selfiePath = selfiePath;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public String getRejectionReason() {
        return rejectionReason;
    }

    public void setRejectionReason(String rejectionReason) {
        this.rejectionReason = rejectionReason;
    }

    public LocalDateTime getSubmittedAt() {
        return submittedAt;
    }

    public void setSubmittedAt(LocalDateTime submittedAt) {
        this.submittedAt = submittedAt;
    }

    public LocalDateTime getReviewedAt() {
        return reviewedAt;
    }

    public void setReviewedAt(LocalDateTime reviewedAt) {
        this.reviewedAt = reviewedAt;
    }

    public String getReviewedByEmail() {
        return reviewedByEmail;
    }

    public void setReviewedByEmail(String reviewedByEmail) {
        this.reviewedByEmail = reviewedByEmail;
    }
}
