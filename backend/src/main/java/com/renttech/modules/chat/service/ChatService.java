package com.renttech.modules.chat.service;

import com.renttech.exception.ResourceNotFoundException;
import com.renttech.modules.chat.dto.MessageRequest;
import com.renttech.modules.chat.dto.MessageResponse;
import com.renttech.modules.chat.entity.Conversation;
import com.renttech.modules.chat.entity.Message;
import com.renttech.modules.chat.repository.ConversationRepository;
import com.renttech.modules.chat.repository.MessageRepository;
import com.renttech.modules.notification.entity.NotificationType;
import com.renttech.modules.notification.service.NotificationService;
import com.renttech.modules.user.entity.User;
import com.renttech.modules.user.repository.UserRepository;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class ChatService {

    private final ConversationRepository conversationRepository;
    private final MessageRepository messageRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;

    public ChatService(ConversationRepository conversationRepository,
                       MessageRepository messageRepository,
                       UserRepository userRepository,
                       NotificationService notificationService) {
        this.conversationRepository = conversationRepository;
        this.messageRepository = messageRepository;
        this.userRepository = userRepository;
        this.notificationService = notificationService;
    }

    @Transactional
    public MessageResponse sendMessage(String senderEmail, MessageRequest request) {
        User sender = userRepository.findByEmail(senderEmail)
                .orElseThrow(() -> new ResourceNotFoundException("Sender not found with email: " + senderEmail));

        Conversation conversation = conversationRepository.findById(request.getConversationId())
                .orElseThrow(() -> new ResourceNotFoundException("Conversation not found with ID: " + request.getConversationId()));

        // Security check: Only owner or renter of the conversation can send messages
        boolean isOwner = conversation.getOwner().getId().equals(sender.getId());
        boolean isRenter = conversation.getRenter().getId().equals(sender.getId());
        if (!isOwner && !isRenter) {
            throw new AccessDeniedException("You do not have permission to send messages in this conversation");
        }

        // Save message to repository
        Message message = new Message(conversation, sender, request.getContent());
        message = messageRepository.save(message);

        // Update conversation timestamp
        conversation.setLastMessageAt(LocalDateTime.now());
        conversationRepository.save(conversation);

        // Send notification to the other participant
        User recipient = isOwner ? conversation.getRenter() : conversation.getOwner();
        String notificationTitle = "New message from " + sender.getFullName();
        String notificationText = sender.getFullName() + " sent you a message about " + conversation.getEquipment().getTitle() + ": " + request.getContent();
        
        notificationService.createNotification(
                recipient,
                notificationTitle,
                notificationText.length() > 250 ? notificationText.substring(0, 247) + "..." : notificationText,
                NotificationType.CHAT_MESSAGE
        );

        return mapToResponse(message);
    }

    @Transactional
    public List<MessageResponse> getConversationMessages(Long conversationId, String email) {
        Conversation conversation = conversationRepository.findById(conversationId)
                .orElseThrow(() -> new ResourceNotFoundException("Conversation not found with ID: " + conversationId));

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + email));

        // Security check: Only owner or renter can access messages
        if (!conversation.getOwner().getId().equals(user.getId()) && !conversation.getRenter().getId().equals(user.getId())) {
            throw new AccessDeniedException("You do not have permission to view messages in this conversation");
        }

        // Mark incoming messages as read
        List<Message> messages = messageRepository.findByConversationIdOrderByCreatedAtAsc(conversationId);
        LocalDateTime now = LocalDateTime.now();
        for (Message msg : messages) {
            if (!msg.getSender().getId().equals(user.getId()) && !msg.getIsRead()) {
                msg.setIsRead(true);
                msg.setReadAt(now);
                messageRepository.save(msg);
            }
        }

        return messages.stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public void markConversationMessagesAsRead(Long conversationId, String readerEmail) {
        Conversation conversation = conversationRepository.findById(conversationId)
                .orElseThrow(() -> new ResourceNotFoundException("Conversation not found with ID: " + conversationId));

        User reader = userRepository.findByEmail(readerEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + readerEmail));

        if (!conversation.getOwner().getId().equals(reader.getId()) && !conversation.getRenter().getId().equals(reader.getId())) {
            throw new AccessDeniedException("You do not have permission to access this conversation");
        }

        List<Message> unread = messageRepository.findByConversationIdAndIsReadFalse(conversationId);
        LocalDateTime now = LocalDateTime.now();
        for (Message msg : unread) {
            if (!msg.getSender().getId().equals(reader.getId())) {
                msg.setIsRead(true);
                msg.setReadAt(now);
                messageRepository.save(msg);
            }
        }
    }

    private MessageResponse mapToResponse(Message message) {
        return new MessageResponse(
                message.getId(),
                message.getConversation().getId(),
                message.getSender().getId(),
                message.getSender().getFullName(),
                message.getContent(),
                message.getCreatedAt(),
                message.getIsRead(),
                message.getReadAt()
        );
    }
}
