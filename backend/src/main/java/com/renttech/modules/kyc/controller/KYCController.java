package com.renttech.modules.kyc.controller;

import com.renttech.common.ApiResponse;
import com.renttech.modules.kyc.dto.KYCResponse;
import com.renttech.modules.kyc.service.KYCService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/kyc")
public class KYCController {

    private final KYCService kycService;

    public KYCController(KYCService kycService) {
        this.kycService = kycService;
    }

    @PostMapping("/submit")
    public ResponseEntity<ApiResponse<KYCResponse>> submitKYC(
            @RequestParam("documentType") String documentType,
            @RequestParam("documentNumber") String documentNumber,
            @RequestParam("frontFile") MultipartFile frontFile,
            @RequestParam(value = "backFile", required = false) MultipartFile backFile,
            @RequestParam(value = "selfieFile", required = false) MultipartFile selfieFile,
            @AuthenticationPrincipal String email) {
        
        KYCResponse response = kycService.submitKYC(documentType, documentNumber, frontFile, backFile, selfieFile, email);
        return ResponseEntity.ok(ApiResponse.success("KYC request submitted successfully", response));
    }

    @GetMapping("/my")
    public ResponseEntity<ApiResponse<KYCResponse>> getMyKYC(
            @AuthenticationPrincipal String email) {
        
        KYCResponse response = kycService.getLatestKYC(email);
        return ResponseEntity.ok(ApiResponse.success("Your latest KYC details retrieved successfully", response));
    }

    @PutMapping("/resubmit")
    public ResponseEntity<ApiResponse<KYCResponse>> resubmitKYC(
            @RequestParam("documentType") String documentType,
            @RequestParam("documentNumber") String documentNumber,
            @RequestParam("frontFile") MultipartFile frontFile,
            @RequestParam(value = "backFile", required = false) MultipartFile backFile,
            @RequestParam(value = "selfieFile", required = false) MultipartFile selfieFile,
            @AuthenticationPrincipal String email) {
        
        // Under the hood, resubmit performs the same check: creates a new submission if rejected.
        KYCResponse response = kycService.submitKYC(documentType, documentNumber, frontFile, backFile, selfieFile, email);
        return ResponseEntity.ok(ApiResponse.success("KYC request resubmitted successfully", response));
    }

    @GetMapping("/admin/documents/{userId}/{filename:.+}")
    public ResponseEntity<org.springframework.core.io.Resource> getKYCDocument(
            @PathVariable Long userId,
            @PathVariable String filename,
            @AuthenticationPrincipal String adminEmail) {
        
        org.springframework.core.io.Resource resource = kycService.loadKYCDocumentAsResource(userId, filename, adminEmail);
        
        String contentType = "application/octet-stream";
        if (filename.toLowerCase().endsWith(".pdf")) {
            contentType = "application/pdf";
        } else if (filename.toLowerCase().endsWith(".png")) {
            contentType = "image/png";
        } else if (filename.toLowerCase().endsWith(".jpg") || filename.toLowerCase().endsWith(".jpeg")) {
            contentType = "image/jpeg";
        }

        return ResponseEntity.ok()
                .contentType(org.springframework.http.MediaType.parseMediaType(contentType))
                .header(org.springframework.http.HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + filename + "\"")
                .body(resource);
    }
}
