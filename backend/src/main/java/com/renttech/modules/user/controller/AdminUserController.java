package com.renttech.modules.user.controller;

import com.renttech.common.ApiResponse;
import com.renttech.modules.user.dto.AdminUserSummaryResponse;
import com.renttech.modules.user.dto.UserInvestigationDetailResponse;
import com.renttech.modules.user.service.AdminUserService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/admin/users")
public class AdminUserController {

    private final AdminUserService adminUserService;

    public AdminUserController(AdminUserService adminUserService) {
        this.adminUserService = adminUserService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<Page<AdminUserSummaryResponse>>> getUsers(
            @RequestParam(value = "search", required = false) String search,
            @RequestParam(value = "filter", defaultValue = "ALL") String filter,
            @RequestParam(value = "page", defaultValue = "0") int page,
            @RequestParam(value = "size", defaultValue = "10") int size,
            @RequestParam(value = "sortBy", defaultValue = "id") String sortBy,
            @RequestParam(value = "sortDir", defaultValue = "desc") String sortDir,
            @AuthenticationPrincipal String adminEmail) {

        Sort sort = sortDir.equalsIgnoreCase("desc") ? Sort.by(sortBy).descending() : Sort.by(sortBy).ascending();
        Pageable pageable = PageRequest.of(page, size, sort);
        
        Page<AdminUserSummaryResponse> response = adminUserService.searchAndFilterUsers(adminEmail, search, filter, pageable);
        return ResponseEntity.ok(ApiResponse.success("Platform users retrieved successfully", response));
    }

    @GetMapping("/{id}/investigate")
    public ResponseEntity<ApiResponse<UserInvestigationDetailResponse>> investigateUser(
            @PathVariable Long id,
            @AuthenticationPrincipal String adminEmail) {
        
        UserInvestigationDetailResponse response = adminUserService.investigateUser(adminEmail, id);
        return ResponseEntity.ok(ApiResponse.success("User investigation profile loaded", response));
    }

    @PutMapping("/{id}/suspend")
    public ResponseEntity<ApiResponse<Void>> suspendUser(
            @PathVariable Long id,
            @AuthenticationPrincipal String adminEmail) {
        
        adminUserService.suspendUser(adminEmail, id);
        return ResponseEntity.ok(ApiResponse.success("User has been suspended successfully", null));
    }

    @PutMapping("/{id}/reactivate")
    public ResponseEntity<ApiResponse<Void>> reactivateUser(
            @PathVariable Long id,
            @AuthenticationPrincipal String adminEmail) {
        
        adminUserService.reactivateUser(adminEmail, id);
        return ResponseEntity.ok(ApiResponse.success("User has been reactivated successfully", null));
    }
}
