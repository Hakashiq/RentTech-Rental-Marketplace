package com.renttech.modules.kyc.service;

import com.renttech.exception.*;
import com.renttech.modules.equipment.service.StorageService;
import com.renttech.modules.equipment.service.CloudinaryStorageService;
import com.renttech.modules.kyc.dto.KYCResponse;
import com.renttech.modules.kyc.entity.KYCStatus;
import com.renttech.modules.kyc.entity.KYCVerification;
import com.renttech.modules.kyc.repository.KYCVerificationRepository;
import com.renttech.modules.notification.entity.NotificationType;
import com.renttech.modules.notification.service.NotificationService;
import com.renttech.modules.user.entity.User;
import com.renttech.modules.user.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@Service
public class KYCService {

    private static final Logger logger = LoggerFactory.getLogger(KYCService.class);

    private final KYCVerificationRepository kycVerificationRepository;
    private final UserRepository userRepository;
    private final StorageService storageService;
    private final NotificationService notificationService;

    public KYCService(KYCVerificationRepository kycVerificationRepository,
                      UserRepository userRepository,
                      StorageService storageService,
                      NotificationService notificationService) {
        this.kycVerificationRepository = kycVerificationRepository;
        this.userRepository = userRepository;
        this.storageService = storageService;
        this.notificationService = notificationService;
    }

    @Transactional
    public KYCResponse submitKYC(String documentType, String documentNumber,
                                 MultipartFile frontFile, MultipartFile backFile, MultipartFile selfieFile,
                                 String email) {
        
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + email));

        if (documentType == null || documentType.isBlank()) {
            throw new InvalidKYCDocumentException("Document type is required");
        }
        if (documentNumber == null || documentNumber.isBlank()) {
            throw new InvalidKYCDocumentException("Document number is required");
        }

        // Rule: Only one active request at a time
        Optional<KYCVerification> latestOpt = kycVerificationRepository.findFirstByUserIdOrderBySubmittedAtDesc(user.getId());
        if (latestOpt.isPresent()) {
            KYCStatus status = latestOpt.get().getStatus();
            if (status == KYCStatus.PENDING) {
                throw new DuplicateKYCRequestException("Cannot submit another request while one is PENDING");
            }
            if (status == KYCStatus.APPROVED) {
                throw new KYCAlreadyApprovedException("Cannot modify an APPROVED request");
            }
        }

        validateKYCFile(frontFile, "documentFront");
        if (selfieFile != null) {
            validateKYCFile(selfieFile, "selfie");
        }

        KYCVerification verification = new KYCVerification();
        verification.setUser(user);
        verification.setDocumentType(documentType);
        verification.setDocumentNumber(documentNumber);
        verification.setStatus(KYCStatus.PENDING);
        verification.setSubmittedAt(LocalDateTime.now());

        try {
            // Save files to isolated security partition
            String folder = "secure/kyc/" + user.getId() + "/";
            
            String frontResult = storageService.storeFile(frontFile, folder);
            String[] frontParts = frontResult.split(";");
            verification.setDocumentFrontPath(frontParts[0]);
            verification.setDocumentFrontPublicId(frontParts[1]);
            verification.setDocumentFrontOriginalName(frontFile.getOriginalFilename());

            if (backFile != null && !backFile.isEmpty()) {
                validateKYCFile(backFile, "documentBack");
                String backResult = storageService.storeFile(backFile, folder);
                String[] backParts = backResult.split(";");
                verification.setDocumentBackPath(backParts[0]);
                verification.setDocumentBackPublicId(backParts[1]);
                verification.setDocumentBackOriginalName(backFile.getOriginalFilename());
            }

            if (selfieFile != null && !selfieFile.isEmpty()) {
                String selfieResult = storageService.storeFile(selfieFile, folder);
                String[] selfieParts = selfieResult.split(";");
                verification.setSelfiePath(selfieParts[0]);
                verification.setSelfiePublicId(selfieParts[1]);
                verification.setSelfieOriginalName(selfieFile.getOriginalFilename());
            }

        } catch (IOException e) {
            throw new RuntimeException("Failed to save KYC documents: " + e.getMessage(), e);
        }

        KYCVerification saved = kycVerificationRepository.save(verification);
        notificationService.createNotification(
                null,
                "New KYC Submission Received",
                "User " + user.getFullName() + " has submitted a new KYC application.",
                NotificationType.KYC_SUBMITTED
        );
        logger.info("User ID {} submitted KYC application: Document Type {}", user.getId(), documentType);
        return mapToResponse(saved);
    }

    @Transactional
    public KYCResponse resubmitKYC(String documentType, String documentNumber,
                                   MultipartFile frontFile, MultipartFile backFile, MultipartFile selfieFile,
                                   String email) {
        
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + email));

        KYCVerification latest = kycVerificationRepository.findFirstByUserIdOrderBySubmittedAtDesc(user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("No previous KYC application found to resubmit"));

        if (latest.getStatus() != KYCStatus.REJECTED) {
            throw new InvalidKYCDocumentException("You can only resubmit KYC if your previous status was REJECTED");
        }

        if (documentType == null || documentType.isBlank()) {
            throw new InvalidKYCDocumentException("Document type is required");
        }
        if (documentNumber == null || documentNumber.isBlank()) {
            throw new InvalidKYCDocumentException("Document number is required");
        }

        validateKYCFile(frontFile, "documentFront");

        latest.setDocumentType(documentType);
        latest.setDocumentNumber(documentNumber);
        latest.setStatus(KYCStatus.PENDING);
        latest.setRejectionReason(null); // Reset explanation reason
        latest.setSubmittedAt(LocalDateTime.now());

        // Delete old files from Cloudinary before saving new ones to prevent orphaned files
        if (latest.getDocumentFrontPath() != null && latest.getDocumentFrontPublicId() != null) {
            try {
                storageService.deleteFile(latest.getDocumentFrontPath() + ";" + latest.getDocumentFrontPublicId());
            } catch (Exception e) {
                logger.error("Failed to delete old front doc: {}", e.getMessage());
            }
        }
        if (latest.getDocumentBackPath() != null && latest.getDocumentBackPublicId() != null) {
            try {
                storageService.deleteFile(latest.getDocumentBackPath() + ";" + latest.getDocumentBackPublicId());
            } catch (Exception e) {
                logger.error("Failed to delete old back doc: {}", e.getMessage());
            }
        }
        if (latest.getSelfiePath() != null && latest.getSelfiePublicId() != null) {
            try {
                storageService.deleteFile(latest.getSelfiePath() + ";" + latest.getSelfiePublicId());
            } catch (Exception e) {
                logger.error("Failed to delete old selfie doc: {}", e.getMessage());
            }
        }

        try {
            String folder = "secure/kyc/" + user.getId() + "/";
            
            String frontResult = storageService.storeFile(frontFile, folder);
            String[] frontParts = frontResult.split(";");
            latest.setDocumentFrontPath(frontParts[0]);
            latest.setDocumentFrontPublicId(frontParts[1]);
            latest.setDocumentFrontOriginalName(frontFile.getOriginalFilename());

            if (backFile != null && !backFile.isEmpty()) {
                validateKYCFile(backFile, "documentBack");
                String backResult = storageService.storeFile(backFile, folder);
                String[] backParts = backResult.split(";");
                latest.setDocumentBackPath(backParts[0]);
                latest.setDocumentBackPublicId(backParts[1]);
                latest.setDocumentBackOriginalName(backFile.getOriginalFilename());
            } else {
                latest.setDocumentBackPath(null);
                latest.setDocumentBackPublicId(null);
                latest.setDocumentBackOriginalName(null);
            }

            if (selfieFile != null && !selfieFile.isEmpty()) {
                validateKYCFile(selfieFile, "selfie");
                String selfieResult = storageService.storeFile(selfieFile, folder);
                String[] selfieParts = selfieResult.split(";");
                latest.setSelfiePath(selfieParts[0]);
                latest.setSelfiePublicId(selfieParts[1]);
                latest.setSelfieOriginalName(selfieFile.getOriginalFilename());
            } else {
                latest.setSelfiePath(null);
                latest.setSelfiePublicId(null);
                latest.setSelfieOriginalName(null);
            }

        } catch (IOException e) {
            throw new RuntimeException("Failed to resubmit KYC documents: " + e.getMessage(), e);
        }

        KYCVerification saved = kycVerificationRepository.save(latest);
        notificationService.createNotification(
                null,
                "New KYC Submission Received",
                "User " + user.getFullName() + " has resubmitted their KYC application.",
                NotificationType.KYC_SUBMITTED
        );
        return mapToResponse(saved);
    }

    @Transactional(readOnly = true)
    public KYCResponse getLatestKYC(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + email));

        return kycVerificationRepository.findFirstByUserIdOrderBySubmittedAtDesc(user.getId())
                .map(this::mapToResponse)
                .orElseThrow(() -> new KYCNotFoundException("No KYC request has been submitted by you yet"));
    }

    @Transactional(readOnly = true)
    public List<KYCResponse> getAllRequestsForAdmin(String status) {
        if (status != null && !status.isBlank()) {
            try {
                KYCStatus kycStatus = KYCStatus.valueOf(status.toUpperCase());
                return kycVerificationRepository.findByStatus(kycStatus).stream()
                        .map(this::mapToResponse)
                        .collect(Collectors.toList());
            } catch (IllegalArgumentException e) {
                // Ignore invalid status and return all
            }
        }
        return kycVerificationRepository.findAll().stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public KYCResponse getKYCById(Long id) {
        KYCVerification verification = kycVerificationRepository.findById(id)
                .orElseThrow(() -> new KYCNotFoundException("KYC verification request not found with ID: " + id));
        return mapToResponse(verification);
    }

    @Transactional
    public KYCResponse approveKYC(Long id, String adminEmail) {
        KYCVerification verification = kycVerificationRepository.findById(id)
                .orElseThrow(() -> new KYCNotFoundException("KYC verification request not found with ID: " + id));

        if (verification.getStatus() == KYCStatus.APPROVED) {
            throw new KYCAlreadyApprovedException("KYC request is already APPROVED");
        }

        User admin = userRepository.findByEmail(adminEmail)
                .orElseThrow(() -> new ResourceNotFoundException("Admin not found with email: " + adminEmail));

        verification.setStatus(KYCStatus.APPROVED);
        verification.setReviewedAt(LocalDateTime.now());
        verification.setReviewedBy(admin);
        verification.setRejectionReason(null); // Clear any old reason

        // Mark user as KYC verified
        User user = verification.getUser();
        user.setKycVerified(true);
        userRepository.save(user);

        KYCVerification saved = kycVerificationRepository.save(verification);

        // Notify User of KYC approval
        notificationService.createNotification(
                user,
                "KYC Verification Approved",
                "Congratulations! Your KYC documents have been reviewed and approved. You can now start listing your technology equipment.",
                NotificationType.KYC_APPROVED
        );

        logger.info("Admin {} approved KYC application ID {} for user ID {}", adminEmail, id, user.getId());

        return mapToResponse(saved);
    }

    @Transactional
    public KYCResponse rejectKYC(Long id, String reason, String adminEmail) {
        if (reason == null || reason.isBlank()) {
            throw new IllegalArgumentException("Rejection reason is mandatory");
        }

        KYCVerification verification = kycVerificationRepository.findById(id)
                .orElseThrow(() -> new KYCNotFoundException("KYC verification request not found with ID: " + id));

        if (verification.getStatus() == KYCStatus.APPROVED) {
            throw new KYCAlreadyApprovedException("Cannot reject an already APPROVED KYC request");
        }

        User admin = userRepository.findByEmail(adminEmail)
                .orElseThrow(() -> new ResourceNotFoundException("Admin not found with email: " + adminEmail));

        verification.setStatus(KYCStatus.REJECTED);
        verification.setRejectionReason(reason);
        verification.setReviewedAt(LocalDateTime.now());
        verification.setReviewedBy(admin);

        // Mark user as unverified
        User user = verification.getUser();
        user.setKycVerified(false);
        userRepository.save(user);

        KYCVerification saved = kycVerificationRepository.save(verification);

        // Notify User of KYC rejection
        notificationService.createNotification(
                user,
                "KYC Verification Rejected",
                "Your KYC document verification was rejected. Reason: " + reason,
                NotificationType.KYC_REJECTED
        );

        logger.info("Admin {} rejected KYC application ID {} for user ID {}. Reason: {}", adminEmail, id, user.getId(), reason);

        return mapToResponse(saved);
    }

    private void validateKYCFile(MultipartFile file, String fieldName) {
        if (file == null || file.isEmpty()) {
            throw new InvalidKYCDocumentException(fieldName + " is required");
        }

        // Validate format: JPG, JPEG, PNG, PDF
        String contentType = file.getContentType();
        if (contentType == null || !(contentType.equalsIgnoreCase("image/jpeg") ||
                                     contentType.equalsIgnoreCase("image/jpg") ||
                                     contentType.equalsIgnoreCase("image/png") ||
                                     contentType.equalsIgnoreCase("application/pdf"))) {
            throw new InvalidKYCDocumentException(fieldName + " must be a JPG, JPEG, PNG, or PDF file");
        }

        // Max size: 5 MB
        if (file.getSize() > 5242880) {
            throw new InvalidKYCDocumentException(fieldName + " size exceeds the maximum limit of 5 MB");
        }
    }

    private KYCResponse mapToResponse(KYCVerification verification) {
        KYCResponse response = new KYCResponse();
        response.setId(verification.getId());
        response.setUserId(verification.getUser().getId());
        response.setUserFullName(verification.getUser().getFullName());
        response.setUserEmail(verification.getUser().getEmail());
        response.setDocumentType(verification.getDocumentType());
        response.setDocumentNumber(verification.getDocumentNumber());
        response.setDocumentFrontPath(verification.getDocumentFrontPath());
        response.setDocumentBackPath(verification.getDocumentBackPath());
        response.setSelfiePath(verification.getSelfiePath());
        response.setDocumentFrontOriginalName(verification.getDocumentFrontOriginalName());
        response.setDocumentBackOriginalName(verification.getDocumentBackOriginalName());
        response.setSelfieOriginalName(verification.getSelfieOriginalName());
        response.setDocumentFrontPublicId(verification.getDocumentFrontPublicId());
        response.setDocumentBackPublicId(verification.getDocumentBackPublicId());
        response.setSelfiePublicId(verification.getSelfiePublicId());
        response.setStatus(verification.getStatus().name());
        response.setRejectionReason(verification.getRejectionReason());
        response.setSubmittedAt(verification.getSubmittedAt());
        response.setReviewedAt(verification.getReviewedAt());
        if (verification.getReviewedBy() != null) {
            response.setReviewedByEmail(verification.getReviewedBy().getEmail());
        }
        return response;
    }

    public org.springframework.core.io.Resource loadKYCDocumentAsResource(String publicId, String adminEmail) {
        User admin = userRepository.findByEmail(adminEmail)
                .orElseThrow(() -> new ResourceNotFoundException("Admin user not found"));

        if (!"ROLE_ADMIN".equals(admin.getRole().getName())) {
            throw new org.springframework.security.access.AccessDeniedException("Only administrators are permitted to view KYC documents");
        }

        try {
            if (storageService instanceof CloudinaryStorageService) {
                return ((CloudinaryStorageService) storageService).downloadSecureResource(publicId);
            } else {
                // Fallback for local files when running without Cloudinary
                java.nio.file.Path filePath = java.nio.file.Paths.get("secure-storage", "kyc", publicId);
                if (!java.nio.file.Files.exists(filePath) && java.nio.file.Files.exists(java.nio.file.Paths.get("backend"))) {
                    filePath = java.nio.file.Paths.get("backend", "secure-storage", "kyc", publicId);
                }
                return new org.springframework.core.io.UrlResource(filePath.toUri());
            }
        } catch (IOException e) {
            throw new RuntimeException("Could not read secure KYC document: " + publicId, e);
        }
    }
}
