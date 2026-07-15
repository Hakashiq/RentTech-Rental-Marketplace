package com.renttech.modules.chat.controller;

import com.renttech.common.ApiResponse;
import com.renttech.modules.chat.dto.ConversationResponse;
import com.renttech.modules.chat.dto.ConversationSummary;
import com.renttech.modules.chat.dto.MessageResponse;
import com.renttech.modules.chat.service.ConversationService;
import com.renttech.modules.chat.service.ChatService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/conversations")
public class ConversationController {

    private final ConversationService conversationService;
    private final ChatService chatService;

    public ConversationController(ConversationService conversationService, ChatService chatService) {
        this.conversationService = conversationService;
        this.chatService = chatService;
    }

    @PostMapping
    public ResponseEntity<ApiResponse<ConversationResponse>> createConversation(
            @Valid @RequestBody com.renttech.modules.chat.dto.CreateConversationRequest request,
            @AuthenticationPrincipal String email) {
        
        ConversationResponse response = conversationService.createConversation(email, request.getEquipmentId());
        return new ResponseEntity<>(
                ApiResponse.success("Conversation created successfully", response),
                HttpStatus.CREATED
        );
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<ConversationSummary>>> getMyConversations(
            @AuthenticationPrincipal String email) {
        
        List<ConversationSummary> response = conversationService.getMyConversations(email);
        return ResponseEntity.ok(ApiResponse.success("Conversations loaded successfully", response));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<ConversationResponse>> getConversationDetails(
            @PathVariable Long id,
            @AuthenticationPrincipal String email) {
        
        ConversationResponse response = conversationService.getConversationDetails(id, email);
        return ResponseEntity.ok(ApiResponse.success("Conversation details loaded successfully", response));
    }

    @GetMapping("/{id}/messages")
    public ResponseEntity<ApiResponse<List<MessageResponse>>> getConversationMessages(
            @PathVariable Long id,
            @AuthenticationPrincipal String email) {
        
        List<MessageResponse> response = chatService.getConversationMessages(id, email);
        return ResponseEntity.ok(ApiResponse.success("Messages loaded successfully", response));
    }

    @PostMapping("/{id}/messages")
    public ResponseEntity<ApiResponse<MessageResponse>> sendMessage(
            @PathVariable Long id,
            @Valid @RequestBody com.renttech.modules.chat.dto.MessageRequest request,
            @AuthenticationPrincipal String email) {
        request.setConversationId(id);
        MessageResponse response = chatService.sendMessage(email, request);
        return new ResponseEntity<>(
                ApiResponse.success("Message sent successfully", response),
                HttpStatus.CREATED
        );
    }

    @PutMapping("/{id}/read")
    public ResponseEntity<ApiResponse<Void>> markAsRead(
            @PathVariable Long id,
            @AuthenticationPrincipal String email) {
        
        chatService.markConversationMessagesAsRead(id, email);
        return ResponseEntity.ok(ApiResponse.success("Conversation messages marked as read successfully"));
    }
}
