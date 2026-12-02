package com.renttech.modules.chat.controller;

import com.renttech.modules.chat.dto.MessageRequest;
import com.renttech.modules.chat.dto.MessageResponse;
import com.renttech.modules.chat.service.ChatService;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Controller;

import java.security.Principal;

@Controller
public class ChatWebSocketController {

    private final ChatService chatService;
    private final SimpMessagingTemplate simpMessagingTemplate;

    public ChatWebSocketController(ChatService chatService, SimpMessagingTemplate simpMessagingTemplate) {
        this.chatService = chatService;
        this.simpMessagingTemplate = simpMessagingTemplate;
    }

    @MessageMapping("/chat.send")
    public void sendMessage(MessageRequest request, Principal principal) {
        String senderEmail = principal.getName();
        MessageResponse response = chatService.sendMessage(senderEmail, request);
        
        // Broadcast to all subscribers of this conversation topic
        simpMessagingTemplate.convertAndSend("/topic/chat/" + request.getConversationId(), response);
    }

    @MessageMapping("/chat.join")
    public void joinConversation(MessageRequest request, Principal principal) {
        // Handshake hook when a user joins a conversation topic.
    }

    @MessageMapping("/chat.read")
    public void markRead(java.util.Map<String, Object> payload, Principal principal) {
        if (payload == null || payload.get("conversationId") == null || principal == null) {
            return;
        }
        Long conversationId = Long.valueOf(payload.get("conversationId").toString());
        chatService.markConversationMessagesAsRead(conversationId, principal.getName());

        java.util.Map<String, Object> receipt = new java.util.HashMap<>();
        receipt.put("type", "READ_RECEIPT");
        receipt.put("conversationId", conversationId);
        receipt.put("readAt", java.time.LocalDateTime.now().toString());
        simpMessagingTemplate.convertAndSend("/topic/chat/" + conversationId, receipt);
    }
}
