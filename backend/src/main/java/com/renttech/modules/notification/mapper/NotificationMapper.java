package com.renttech.modules.notification.mapper;

import com.renttech.modules.notification.dto.NotificationResponse;
import com.renttech.modules.notification.entity.Notification;
import org.springframework.stereotype.Component;

@Component
public class NotificationMapper {

    public NotificationResponse mapToResponse(Notification notification) {
        if (notification == null) return null;

        NotificationResponse response = new NotificationResponse();
        response.setId(notification.getId());
        if (notification.getRecipient() != null) {
            response.setRecipientId(notification.getRecipient().getId());
        }
        response.setTitle(notification.getTitle());
        response.setMessage(notification.getMessage());
        response.setNotificationType(notification.getNotificationType());
        response.setRead(notification.isRead());
        response.setCreatedAt(notification.getCreatedAt());

        return response;
    }
}
