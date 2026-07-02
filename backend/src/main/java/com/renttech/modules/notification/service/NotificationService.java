package com.renttech.modules.notification.service;

import com.renttech.exception.ResourceNotFoundException;
import com.renttech.modules.notification.dto.NotificationResponse;
import com.renttech.modules.notification.entity.Notification;
import com.renttech.modules.notification.entity.NotificationType;
import com.renttech.modules.notification.mapper.NotificationMapper;
import com.renttech.modules.notification.repository.NotificationRepository;
import com.renttech.modules.user.entity.User;
import com.renttech.modules.user.repository.UserRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;
    private final NotificationMapper notificationMapper;

    public NotificationService(NotificationRepository notificationRepository,
                               UserRepository userRepository,
                               NotificationMapper notificationMapper) {
        this.notificationRepository = notificationRepository;
        this.userRepository = userRepository;
        this.notificationMapper = notificationMapper;
    }

    @Transactional
    public void createNotification(User recipient, String title, String message, NotificationType type) {
        if (recipient == null) return;
        Notification notification = new Notification(recipient, title, message, type);
        notificationRepository.save(notification);
    }

    @Transactional(readOnly = true)
    public Page<NotificationResponse> getMyNotifications(String email, Pageable pageable) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + email));

        // Future retention policy hook:
        // We could filter out records older than 90 days here if needed.
        
        return notificationRepository.findByRecipientIdOrderByCreatedAtDescIdDesc(user.getId(), pageable)
                .map(notificationMapper::mapToResponse);
    }

    @Transactional(readOnly = true)
    public int getMyUnreadCount(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + email));
        return notificationRepository.countByRecipientIdAndIsReadFalse(user.getId());
    }

    @Transactional
    public NotificationResponse markAsRead(Long id, String email) {
        Notification notification = notificationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Notification not found with ID: " + id));

        // Authorization check: User must own the notification
        if (!notification.getRecipient().getEmail().equals(email)) {
            throw new AccessDeniedException("You are not authorized to access this notification");
        }

        notification.setRead(true);
        Notification saved = notificationRepository.save(notification);
        return notificationMapper.mapToResponse(saved);
    }

    @Transactional
    public void markAllRead(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + email));

        notificationRepository.markAllReadForRecipient(user.getId());
    }

    @Transactional
    public void deleteNotification(Long id, String email) {
        Notification notification = notificationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Notification not found with ID: " + id));

        // Authorization check: User must own the notification
        if (!notification.getRecipient().getEmail().equals(email)) {
            throw new AccessDeniedException("You are not authorized to delete this notification");
        }

        notificationRepository.delete(notification);
    }

    @Transactional
    public void createSystemNotification(String title, String message, String adminEmail) {
        User admin = userRepository.findByEmail(adminEmail)
                .orElseThrow(() -> new ResourceNotFoundException("Admin not found with email: " + adminEmail));

        // Double-check authorization
        if (admin.getRole() == null || !admin.getRole().getName().equals("ROLE_ADMIN")) {
            throw new AccessDeniedException("Only administrators can broadcast SYSTEM notifications");
        }

        // Broadcast to all users in a simple loop (Placement Edition standard)
        List<User> allUsers = userRepository.findAll();
        for (User user : allUsers) {
            Notification notification = new Notification(user, title, message, NotificationType.SYSTEM);
            notificationRepository.save(notification);
        }
    }
}
