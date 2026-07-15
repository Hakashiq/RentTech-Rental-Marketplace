package com.renttech.modules.chat.dto;

import java.time.LocalDateTime;

public class ConversationSummary {
    private Long id;
    private Long equipmentId;
    private String equipmentTitle;
    private String equipmentImage;
    private Long otherParticipantId;
    private String otherParticipantName;
    private String lastMessage;
    private LocalDateTime lastMessageTime;
    private int unreadCount;

    public ConversationSummary() {}

    public ConversationSummary(Long id, Long equipmentId, String equipmentTitle, String equipmentImage,
                               Long otherParticipantId, String otherParticipantName, String lastMessage,
                               LocalDateTime lastMessageTime, int unreadCount) {
        this.id = id;
        this.equipmentId = equipmentId;
        this.equipmentTitle = equipmentTitle;
        this.equipmentImage = equipmentImage;
        this.otherParticipantId = otherParticipantId;
        this.otherParticipantName = otherParticipantName;
        this.lastMessage = lastMessage;
        this.lastMessageTime = lastMessageTime;
        this.unreadCount = unreadCount;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getEquipmentId() { return equipmentId; }
    public void setEquipmentId(Long equipmentId) { this.equipmentId = equipmentId; }

    public String getEquipmentTitle() { return equipmentTitle; }
    public void setEquipmentTitle(String equipmentTitle) { this.equipmentTitle = equipmentTitle; }

    public String getEquipmentImage() { return equipmentImage; }
    public void setEquipmentImage(String equipmentImage) { this.equipmentImage = equipmentImage; }

    public Long getOtherParticipantId() { return otherParticipantId; }
    public void setOtherParticipantId(Long otherParticipantId) { this.otherParticipantId = otherParticipantId; }

    public String getOtherParticipantName() { return otherParticipantName; }
    public void setOtherParticipantName(String otherParticipantName) { this.otherParticipantName = otherParticipantName; }

    public String getLastMessage() { return lastMessage; }
    public void setLastMessage(String lastMessage) { this.lastMessage = lastMessage; }

    public LocalDateTime getLastMessageTime() { return lastMessageTime; }
    public void setLastMessageTime(LocalDateTime lastMessageTime) { this.lastMessageTime = lastMessageTime; }

    public int getUnreadCount() { return unreadCount; }
    public void setUnreadCount(int unreadCount) { this.unreadCount = unreadCount; }
}
