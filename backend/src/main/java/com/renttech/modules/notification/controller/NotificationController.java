package com.renttech.modules.notification.controller;

import com.renttech.common.ApiResponse;
import com.renttech.modules.notification.dto.NotificationResponse;
import com.renttech.modules.notification.dto.SystemNotificationRequest;
import com.renttech.modules.notification.service.NotificationService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
public class NotificationController {

    private final NotificationService notificationService;

    public NotificationController(NotificationService notificationService) {
        this.notificationService = notificationService;
    }

    @GetMapping("/notifications")
    public ResponseEntity<ApiResponse<Page<NotificationResponse>>> getNotifications(
            @AuthenticationPrincipal String email,
            @PageableDefault(size = 20) Pageable pageable) {
        
        Page<NotificationResponse> notifications = notificationService.getMyNotifications(email, pageable);
        return ResponseEntity.ok(ApiResponse.success("Notifications retrieved successfully", notifications));
    }

    @GetMapping("/notifications/unread-count")
    public ResponseEntity<ApiResponse<Integer>> getUnreadCount(
            @AuthenticationPrincipal String email) {
        
        int unreadCount = notificationService.getMyUnreadCount(email);
        return ResponseEntity.ok(ApiResponse.success("Unread count retrieved successfully", unreadCount));
    }

    @PutMapping("/notifications/{id}/read")
    public ResponseEntity<ApiResponse<NotificationResponse>> markAsRead(
            @PathVariable Long id,
            @AuthenticationPrincipal String email) {
        
        NotificationResponse response = notificationService.markAsRead(id, email);
        return ResponseEntity.ok(ApiResponse.success("Notification marked as read", response));
    }

    @PutMapping("/notifications/read-all")
    public ResponseEntity<ApiResponse<Void>> markAllAsRead(
            @AuthenticationPrincipal String email) {
        
        notificationService.markAllRead(email);
        return ResponseEntity.ok(ApiResponse.success("All notifications marked as read", null));
    }

    @DeleteMapping("/notifications/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteNotification(
            @PathVariable Long id,
            @AuthenticationPrincipal String email) {
        
        notificationService.deleteNotification(id, email);
        return ResponseEntity.ok(ApiResponse.success("Notification deleted successfully", null));
    }

    @PostMapping("/admin/notifications/system")
    public ResponseEntity<ApiResponse<Void>> sendSystemNotification(
            @RequestBody SystemNotificationRequest request,
            @AuthenticationPrincipal String email) {
        
        notificationService.createSystemNotification(request.getTitle(), request.getMessage(), email);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("System notification broadcast successfully to all users", null));
    }
}
