package com.renttech.modules.user.controller;

import com.renttech.common.ApiResponse;
import com.renttech.modules.user.dto.UserResponse;
import com.renttech.modules.user.service.UserService;
import com.renttech.modules.user.dto.UserUpdateRequest;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping("/users/me")
    public ResponseEntity<ApiResponse<UserResponse>> getMe(@AuthenticationPrincipal String email) {
        UserResponse response = userService.getCurrentUser(email);
        return ResponseEntity.ok(ApiResponse.success("User profile retrieved successfully", response));
    }

    @PutMapping("/users/me")
    public ResponseEntity<ApiResponse<UserResponse>> updateMe(
            @Valid @RequestBody UserUpdateRequest request,
            @AuthenticationPrincipal String email) {
        UserResponse response = userService.updateProfile(request, email);
        return ResponseEntity.ok(ApiResponse.success("User profile updated successfully", response));
    }
}
