package com.renttech.modules.kyc.service;

import com.renttech.exception.*;
import com.renttech.modules.equipment.service.StorageService;
import com.renttech.modules.kyc.dto.KYCResponse;
import com.renttech.modules.kyc.entity.KYCStatus;
import com.renttech.modules.kyc.entity.KYCVerification;
import com.renttech.modules.kyc.repository.KYCVerificationRepository;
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

@Service
public class KYCService {

    private final KYCVerificationRepository kycVerificationRepository;
    private final UserRepository userRepository;
    private final StorageService storageService;

    public KYCService(KYCVerificationRepository kycVerificationRepository,
                      UserRepository userRepository,
                      StorageService storageService) {
        this.kycVerificationRepository = kycVerificationRepository;
        this.userRepository = userRepository;
        this.storageService = storageService;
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

        // Validate files
        validateKYCFile(frontFile, "Front document");
        if (backFile != null && !backFile.isEmpty()) {
            validateKYCFile(backFile, "Back document");
        }
        if (selfieFile != null && !selfieFile.isEmpty()) {
            validateKYCFile(selfieFile, "Selfie photo");
        }

        try {
            String subDir = "secure/kyc/" + user.getId();
            
            // Upload front
            String frontFileName = storageService.storeFile(frontFile, subDir);
            String frontPath = "secure-uploads/kyc/" + user.getId() + "/" + frontFileName;

            // Upload back (optional)
            String backPath = null;
            if (backFile != null && !backFile.isEmpty()) {
                String backFileName = storageService.storeFile(backFile, subDir);
                backPath = "secure-uploads/kyc/" + user.getId() + "/" + backFileName;
            }

            // Upload selfie (optional)
            String selfiePath = null;
            if (selfieFile != null && !selfieFile.isEmpty()) {
                String selfieFileName = storageService.storeFile(selfieFile, subDir);
                selfiePath = "secure-uploads/kyc/" + user.getId() + "/" + selfieFileName;
            }

            KYCVerification verification = KYCVerification.builder()
                    .user(user)
                    .documentType(documentType)
                    .documentNumber(documentNumber)
                    .documentFrontPath(frontPath)
                    .documentBackPath(backPath)
                    .selfiePath(selfiePath)
                    .status(KYCStatus.PENDING)
                    .submittedAt(LocalDateTime.now())
                    .build();

            KYCVerification saved = kycVerificationRepository.save(verification);
            return mapToResponse(saved);

        } catch (IOException e) {
            throw new RuntimeException("Failed to upload KYC document files: " + e.getMessage(), e);
        }
    }

    @Transactional(readOnly = true)
    public KYCResponse getLatestKYC(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + email));

        return kycVerificationRepository.findFirstByUserIdOrderBySubmittedAtDesc(user.getId())
                .map(this::mapToResponse)
                .orElse(null);
    }

    @Transactional(readOnly = true)
    public List<KYCResponse> getAllRequestsForAdmin(String statusStr) {
        if (statusStr != null && !statusStr.isBlank()) {
            try {
                KYCStatus status = KYCStatus.valueOf(statusStr.toUpperCase());
                return kycVerificationRepository.findByStatus(status).stream()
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

    private KYCResponse mapToResponse(KYCVerification entity) {
        return new KYCResponse(
                entity.getId(),
                entity.getUser().getId(),
                entity.getUser().getEmail(),
                entity.getUser().getFullName(),
                entity.getDocumentType(),
                entity.getDocumentNumber(),
                entity.getDocumentFrontPath(),
                entity.getDocumentBackPath(),
                entity.getSelfiePath(),
                entity.getStatus().name(),
                entity.getRejectionReason(),
                entity.getSubmittedAt(),
                entity.getReviewedAt(),
                entity.getReviewedBy() != null ? entity.getReviewedBy().getEmail() : null
        );
    }
}
