package com.renttech.modules.chat.service;

import com.renttech.exception.ResourceNotFoundException;
import com.renttech.exception.UnauthorizedKYCAccessException;
import com.renttech.modules.chat.dto.ConversationResponse;
import com.renttech.modules.chat.dto.ConversationSummary;
import com.renttech.modules.chat.entity.Conversation;
import com.renttech.modules.chat.entity.Message;
import com.renttech.modules.chat.repository.ConversationRepository;
import com.renttech.modules.chat.repository.MessageRepository;
import com.renttech.modules.equipment.entity.Equipment;
import com.renttech.modules.equipment.entity.EquipmentImage;
import com.renttech.modules.equipment.repository.EquipmentImageRepository;
import com.renttech.modules.equipment.repository.EquipmentRepository;
import com.renttech.modules.user.entity.User;
import com.renttech.modules.user.repository.UserRepository;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class ConversationService {

    private final ConversationRepository conversationRepository;
    private final MessageRepository messageRepository;
    private final UserRepository userRepository;
    private final EquipmentRepository equipmentRepository;
    private final EquipmentImageRepository equipmentImageRepository;

    public ConversationService(ConversationRepository conversationRepository,
                               MessageRepository messageRepository,
                               UserRepository userRepository,
                               EquipmentRepository equipmentRepository,
                               EquipmentImageRepository equipmentImageRepository) {
        this.conversationRepository = conversationRepository;
        this.messageRepository = messageRepository;
        this.userRepository = userRepository;
        this.equipmentRepository = equipmentRepository;
        this.equipmentImageRepository = equipmentImageRepository;
    }

    @Transactional
    public ConversationResponse createConversation(String renterEmail, Long equipmentId) {
        User renter = userRepository.findByEmail(renterEmail)
                .orElseThrow(() -> new ResourceNotFoundException("Renter not found with email: " + renterEmail));

        if (!renter.isKycVerified()) {
            throw new UnauthorizedKYCAccessException("Identity verification is required before you can start a rental conversation.");
        }

        Equipment equipment = equipmentRepository.findById(equipmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Equipment not found with ID: " + equipmentId));

        User owner = equipment.getOwner();
        if (owner.getId().equals(renter.getId())) {
            throw new IllegalArgumentException("You cannot start a conversation about your own equipment");
        }

        // Prevent duplicates
        Optional<Conversation> existing = conversationRepository.findByEquipmentIdAndRenterId(equipmentId, renter.getId());
        Conversation conversation;
        if (existing.isPresent()) {
            conversation = existing.get();
        } else {
            conversation = new Conversation(equipment, owner, renter);
            conversation = conversationRepository.save(conversation);
        }

        return mapToResponse(conversation);
    }

    @Transactional(readOnly = true)
    public List<ConversationSummary> getMyConversations(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + email));

        List<Conversation> conversations = conversationRepository.findByOwnerIdOrRenterIdOrderByLastMessageAtDesc(user.getId(), user.getId());

        return conversations.stream().map(c -> {
            boolean isOwner = c.getOwner().getId().equals(user.getId());
            User otherUser = isOwner ? c.getRenter() : c.getOwner();

            Message latestMsg = messageRepository.findLatestMessage(c.getId());
            String lastMessageText = (latestMsg != null) ? latestMsg.getContent() : "No messages yet";
            LocalDateTime lastMessageTime = (latestMsg != null) ? latestMsg.getCreatedAt() : c.getLastMessageAt();

            // Simple unread calculation: count messages from the other user if they are newer than last read (optional)
            // Or keep unread count 0 if not implemented. Let's make it return 0 or default since read receipts are out of scope.
            // But to support unread badges, we will count unread messages by matching chat notifications or messages later.
            int unread = 0; 

            List<EquipmentImage> images = equipmentImageRepository.findByEquipmentId(c.getEquipment().getId());
            String imagePath = images.isEmpty() ? null : "/uploads/" + images.get(0).getFileName();

            return new ConversationSummary(
                c.getId(),
                c.getEquipment().getId(),
                c.getEquipment().getTitle(),
                imagePath,
                otherUser.getId(),
                otherUser.getFullName(),
                lastMessageText,
                lastMessageTime,
                unread
            );
        }).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public ConversationResponse getConversationDetails(Long id, String email) {
        Conversation conversation = conversationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Conversation not found with ID: " + id));

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + email));

        // Security check: Only owner or renter can access
        if (!conversation.getOwner().getId().equals(user.getId()) && !conversation.getRenter().getId().equals(user.getId())) {
            throw new AccessDeniedException("You do not have permission to access this conversation");
        }

        return mapToResponse(conversation);
    }

    public ConversationResponse mapToResponse(Conversation conversation) {
        List<EquipmentImage> images = equipmentImageRepository.findByEquipmentId(conversation.getEquipment().getId());
        String imagePath = images.isEmpty() ? null : "/uploads/" + images.get(0).getFileName();

        return ConversationResponse.builder()
                .id(conversation.getId())
                .equipmentId(conversation.getEquipment().getId())
                .equipmentTitle(conversation.getEquipment().getTitle())
                .equipmentImage(imagePath)
                .equipmentDailyPrice(conversation.getEquipment().getDailyRentalPrice())
                .ownerId(conversation.getOwner().getId())
                .ownerName(conversation.getOwner().getFullName())
                .renterId(conversation.getRenter().getId())
                .renterName(conversation.getRenter().getFullName())
                .createdAt(conversation.getCreatedAt())
                .updatedAt(conversation.getUpdatedAt())
                .lastMessageAt(conversation.getLastMessageAt())
                .build();
    }
}
