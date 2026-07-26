package com.renttech.modules.kyc.entity;

import com.renttech.modules.user.entity.User;
import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "kyc_verifications")
public class KYCVerification {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "document_type", nullable = false)
    private String documentType;

    @Column(name = "document_number", nullable = false)
    private String documentNumber;

    @Column(name = "document_front_path", nullable = false)
    private String documentFrontPath;

    @Column(name = "document_back_path")
    private String documentBackPath;

    @Column(name = "selfie_path")
    private String selfiePath;

    @Column(name = "document_front_public_id")
    private String documentFrontPublicId;

    @Column(name = "document_back_public_id")
    private String documentBackPublicId;

    @Column(name = "selfie_public_id")
    private String selfiePublicId;

    @Column(name = "document_front_original_name")
    private String documentFrontOriginalName;

    @Column(name = "document_back_original_name")
    private String documentBackOriginalName;

    @Column(name = "selfie_original_name")
    private String selfieOriginalName;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private KYCStatus status;

    @Column(name = "rejection_reason")
    private String rejectionReason;

    @Column(name = "submitted_at", nullable = false)
    private LocalDateTime submittedAt;

    @Column(name = "reviewed_at")
    private LocalDateTime reviewedAt;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "reviewed_by_id")
    private User reviewedBy;

    public KYCVerification() {}

    public KYCVerification(Long id, User user, String documentType, String documentNumber,
                           String documentFrontPath, String documentBackPath, String selfiePath,
                           KYCStatus status, String rejectionReason, LocalDateTime submittedAt,
                           LocalDateTime reviewedAt, User reviewedBy) {
        this.id = id;
        this.user = user;
        this.documentType = documentType;
        this.documentNumber = documentNumber;
        this.documentFrontPath = documentFrontPath;
        this.documentBackPath = documentBackPath;
        this.selfiePath = selfiePath;
        this.status = status;
        this.rejectionReason = rejectionReason;
        this.submittedAt = submittedAt;
        this.reviewedAt = reviewedAt;
        this.reviewedBy = reviewedBy;
    }

    public KYCVerification(Long id, User user, String documentType, String documentNumber,
                           String documentFrontPath, String documentBackPath, String selfiePath,
                           String documentFrontOriginalName, String documentBackOriginalName, String selfieOriginalName,
                           KYCStatus status, String rejectionReason, LocalDateTime submittedAt,
                           LocalDateTime reviewedAt, User reviewedBy) {
        this(id, user, documentType, documentNumber, documentFrontPath, documentBackPath, selfiePath, status, rejectionReason, submittedAt, reviewedAt, reviewedBy);
        this.documentFrontOriginalName = documentFrontOriginalName;
        this.documentBackOriginalName = documentBackOriginalName;
        this.selfieOriginalName = selfieOriginalName;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public User getUser() {
        return user;
    }

    public void setUser(User user) {
        this.user = user;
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

    public String getDocumentFrontPublicId() {
        return documentFrontPublicId;
    }

    public void setDocumentFrontPublicId(String documentFrontPublicId) {
        this.documentFrontPublicId = documentFrontPublicId;
    }

    public String getDocumentBackPublicId() {
        return documentBackPublicId;
    }

    public void setDocumentBackPublicId(String documentBackPublicId) {
        this.documentBackPublicId = documentBackPublicId;
    }

    public String getSelfiePublicId() {
        return selfiePublicId;
    }

    public void setSelfiePublicId(String selfiePublicId) {
        this.selfiePublicId = selfiePublicId;
    }

    public String getDocumentFrontOriginalName() {
        return documentFrontOriginalName;
    }

    public void setDocumentFrontOriginalName(String documentFrontOriginalName) {
        this.documentFrontOriginalName = documentFrontOriginalName;
    }

    public String getDocumentBackOriginalName() {
        return documentBackOriginalName;
    }

    public void setDocumentBackOriginalName(String documentBackOriginalName) {
        this.documentBackOriginalName = documentBackOriginalName;
    }

    public String getSelfieOriginalName() {
        return selfieOriginalName;
    }

    public void setSelfieOriginalName(String selfieOriginalName) {
        this.selfieOriginalName = selfieOriginalName;
    }

    public KYCStatus getStatus() {
        return status;
    }

    public void setStatus(KYCStatus status) {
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

    public User getReviewedBy() {
        return reviewedBy;
    }

    public void setReviewedBy(User reviewedBy) {
        this.reviewedBy = reviewedBy;
    }

    public static KYCVerificationBuilder builder() {
        return new KYCVerificationBuilder();
    }

    public static class KYCVerificationBuilder {
        private Long id;
        private User user;
        private String documentType;
        private String documentNumber;
        private String documentFrontPath;
        private String documentBackPath;
        private String selfiePath;
        private String documentFrontOriginalName;
        private String documentBackOriginalName;
        private String selfieOriginalName;
        private KYCStatus status;
        private String rejectionReason;
        private LocalDateTime submittedAt;
        private LocalDateTime reviewedAt;
        private User reviewedBy;

        public KYCVerificationBuilder id(Long id) {
            this.id = id;
            return this;
        }

        public KYCVerificationBuilder user(User user) {
            this.user = user;
            return this;
        }

        public KYCVerificationBuilder documentType(String documentType) {
            this.documentType = documentType;
            return this;
        }

        public KYCVerificationBuilder documentNumber(String documentNumber) {
            this.documentNumber = documentNumber;
            return this;
        }

        public KYCVerificationBuilder documentFrontPath(String documentFrontPath) {
            this.documentFrontPath = documentFrontPath;
            return this;
        }

        public KYCVerificationBuilder documentBackPath(String documentBackPath) {
            this.documentBackPath = documentBackPath;
            return this;
        }

        public KYCVerificationBuilder selfiePath(String selfiePath) {
            this.selfiePath = selfiePath;
            return this;
        }

        public KYCVerificationBuilder status(KYCStatus status) {
            this.status = status;
            return this;
        }

        public KYCVerificationBuilder rejectionReason(String rejectionReason) {
            this.rejectionReason = rejectionReason;
            return this;
        }

        public KYCVerificationBuilder submittedAt(LocalDateTime submittedAt) {
            this.submittedAt = submittedAt;
            return this;
        }

        public KYCVerificationBuilder reviewedAt(LocalDateTime reviewedAt) {
            this.reviewedAt = reviewedAt;
            return this;
        }

        public KYCVerificationBuilder reviewedBy(User reviewedBy) {
            this.reviewedBy = reviewedBy;
            return this;
        }

        public KYCVerificationBuilder documentFrontOriginalName(String name) {
            this.documentFrontOriginalName = name;
            return this;
        }

        public KYCVerificationBuilder documentBackOriginalName(String name) {
            this.documentBackOriginalName = name;
            return this;
        }

        public KYCVerificationBuilder selfieOriginalName(String name) {
            this.selfieOriginalName = name;
            return this;
        }

        public KYCVerification build() {
            return new KYCVerification(id, user, documentType, documentNumber, documentFrontPath,
                    documentBackPath, selfiePath, documentFrontOriginalName, documentBackOriginalName, selfieOriginalName,
                    status, rejectionReason, submittedAt, reviewedAt, reviewedBy);
        }
    }
}
