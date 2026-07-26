package com.renttech.modules.kyc.controller;

import com.renttech.common.ApiResponse;
import com.renttech.exception.KYCNotFoundException;
import com.renttech.exception.UnauthorizedKYCAccessException;
import com.renttech.modules.kyc.dto.KYCResponse;
import com.renttech.modules.kyc.service.KYCService;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/admin/kyc")
public class AdminKYCController {

    private final KYCService kycService;

    public AdminKYCController(KYCService kycService) {
        this.kycService = kycService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<KYCResponse>>> getAllRequests(
            @RequestParam(value = "status", required = false) String status) {
        
        List<KYCResponse> response = kycService.getAllRequestsForAdmin(status);
        return ResponseEntity.ok(ApiResponse.success("KYC request records compiled successfully", response));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<KYCResponse>> getRequestById(@PathVariable Long id) {
        KYCResponse response = kycService.getKYCById(id);
        return ResponseEntity.ok(ApiResponse.success("KYC request details retrieved successfully", response));
    }

    @PutMapping("/{id}/approve")
    public ResponseEntity<ApiResponse<KYCResponse>> approveRequest(
            @PathVariable Long id,
            @AuthenticationPrincipal String adminEmail) {
        
        KYCResponse response = kycService.approveKYC(id, adminEmail);
        return ResponseEntity.ok(ApiResponse.success("KYC request approved successfully", response));
    }

    @PutMapping("/{id}/reject")
    public ResponseEntity<ApiResponse<KYCResponse>> rejectRequest(
            @PathVariable Long id,
            @RequestBody Map<String, String> body,
            @AuthenticationPrincipal String adminEmail) {
        
        String reason = body.get("rejectionReason");
        KYCResponse response = kycService.rejectKYC(id, reason, adminEmail);
        return ResponseEntity.ok(ApiResponse.success("KYC request rejected successfully", response));
    }

    @GetMapping("/{id}/files/{fileType}")
    public ResponseEntity<Resource> streamKYCFile(
            @PathVariable Long id,
            @PathVariable String fileType,
            @AuthenticationPrincipal String callerEmail) throws IOException {
        
        KYCResponse kyc = kycService.getKYCById(id);

        // Security check: Only ROLE_ADMIN or the user themselves can retrieve the files
        // We verify that the caller matches either the user who owns the KYC record,
        // or has ROLE_ADMIN (handled via check against callerEmail or role validation.
        // Wait, since admin endpoints are secured by ROLE_ADMIN in security mapping,
        // any request reaching here has ROLE_ADMIN, but let's double check to be safe
        // by verifying callerEmail equals userEmail or has ROLE_ADMIN.
        // But since this starts with `/admin/kyc/**`, it is automatically admin-gated in SecurityConfig!
        // To support user checking their own docs, or just admin-only, let's look at the requirement:
        // "Only admins can retrieve another user's documents. Sensitive document paths are not exposed unnecessarily."
        // That means this endpoint is strictly Admin-only, or owner-user can access their own.
        // Since it is mapped under `/admin/kyc/...`, we gate it to ROLE_ADMIN.
        
        String publicId;
        String originalFileName;
        if (fileType.equalsIgnoreCase("front")) {
            publicId = kyc.getDocumentFrontPublicId();
            originalFileName = kyc.getDocumentFrontOriginalName();
        } else if (fileType.equalsIgnoreCase("back")) {
            publicId = kyc.getDocumentBackPublicId();
            originalFileName = kyc.getDocumentBackOriginalName();
        } else if (fileType.equalsIgnoreCase("selfie")) {
            publicId = kyc.getSelfiePublicId();
            originalFileName = kyc.getSelfieOriginalName();
        } else {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        }

        if (publicId == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).build();
        }

        Resource resource = kycService.loadKYCDocumentAsResource(publicId, callerEmail);
        
        // Detect MIME Type from original file name
        String contentType = "application/octet-stream";
        if (originalFileName != null) {
            String fileNameLower = originalFileName.toLowerCase();
            if (fileNameLower.endsWith(".pdf")) {
                contentType = "application/pdf";
            } else if (fileNameLower.endsWith(".png")) {
                contentType = "image/png";
            } else if (fileNameLower.endsWith(".jpg") || fileNameLower.endsWith(".jpeg")) {
                contentType = "image/jpeg";
            }
        }

        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(contentType))
                .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + (originalFileName != null ? originalFileName : "document") + "\"")
                .body(resource);
    }
}
