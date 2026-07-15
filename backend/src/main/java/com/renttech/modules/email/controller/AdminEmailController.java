package com.renttech.modules.email.controller;

import com.renttech.common.ApiResponse;
import com.renttech.exception.ResourceNotFoundException;
import com.renttech.modules.email.dto.EmailLogResponse;
import com.renttech.modules.email.entity.EmailLog;
import com.renttech.modules.email.repository.EmailLogRepository;
import com.renttech.modules.email.service.AdminEmailService;
import com.renttech.modules.email.service.EmailService;
import com.renttech.modules.user.service.AdminUserService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/admin/emails")
public class AdminEmailController {

    private final AdminUserService adminUserService;
    private final EmailLogRepository emailLogRepository;
    private final EmailService emailService;
    private final AdminEmailService adminEmailService;

    public AdminEmailController(AdminUserService adminUserService,
                                EmailLogRepository emailLogRepository,
                                EmailService emailService,
                                AdminEmailService adminEmailService) {
        this.adminUserService = adminUserService;
        this.emailLogRepository = emailLogRepository;
        this.emailService = emailService;
        this.adminEmailService = adminEmailService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<Page<EmailLogResponse>>> getEmailLogs(
            @RequestParam(value = "search", required = false) String search,
            @RequestParam(value = "status", required = false) String status,
            @RequestParam(value = "page", defaultValue = "0") int page,
            @RequestParam(value = "size", defaultValue = "10") int size,
            @RequestParam(value = "sortBy", defaultValue = "sentTime") String sortBy,
            @RequestParam(value = "sortDir", defaultValue = "desc") String sortDir,
            @AuthenticationPrincipal String adminEmail) {

        adminUserService.verifyAdmin(adminEmail);

        Sort sort = sortDir.equalsIgnoreCase("desc") ? Sort.by(sortBy).descending() : Sort.by(sortBy).ascending();
        Pageable pageable = PageRequest.of(page, size, sort);

        Page<EmailLogResponse> response = emailLogRepository.searchLogs(search, status, pageable)
                .map(EmailLogResponse::new);

        return ResponseEntity.ok(ApiResponse.success("Email delivery logs retrieved successfully", response));
    }

    @PostMapping("/{id}/resend")
    public ResponseEntity<ApiResponse<EmailLogResponse>> resendEmail(
            @PathVariable Long id,
            @AuthenticationPrincipal String adminEmail) {

        adminUserService.verifyAdmin(adminEmail);

        EmailLog existingLog = emailLogRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Email log not found with ID: " + id));

        // Resend using the core EmailService
        EmailLog newLog = emailService.sendHtmlEmail(
                existingLog.getRecipient(),
                existingLog.getSubject(),
                existingLog.getBody()
        );

        return ResponseEntity.ok(ApiResponse.success("Email delivery retry initiated", new EmailLogResponse(newLog)));
    }

    @PostMapping("/daily-summary")
    public ResponseEntity<ApiResponse<Void>> triggerDailySummary(
            @AuthenticationPrincipal String adminEmail) {

        adminUserService.verifyAdmin(adminEmail);

        // Manually trigger summary email to this admin
        adminEmailService.sendDailySummary(adminEmail);

        return ResponseEntity.ok(ApiResponse.success("Daily performance summary compiled and sent to: " + adminEmail, null));
    }
}
