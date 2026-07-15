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
        // Log or handle when a user joins the chat session on a conversation topic.
        // We can broadcast a simple status or just keep it as a handshake hook.
    }
}
