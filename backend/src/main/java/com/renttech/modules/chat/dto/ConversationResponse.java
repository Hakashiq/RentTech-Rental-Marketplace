package com.renttech.modules.chat.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public class ConversationResponse {
    private Long id;
    private Long equipmentId;
    private String equipmentTitle;
    private String equipmentImage;
    private BigDecimal equipmentDailyPrice;
    private Long ownerId;
    private String ownerName;
    private Long renterId;
    private String renterName;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private LocalDateTime lastMessageAt;

    public ConversationResponse() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getEquipmentId() { return equipmentId; }
    public void setEquipmentId(Long equipmentId) { this.equipmentId = equipmentId; }

    public String getEquipmentTitle() { return equipmentTitle; }
    public void setEquipmentTitle(String equipmentTitle) { this.equipmentTitle = equipmentTitle; }

    public String getEquipmentImage() { return equipmentImage; }
    public void setEquipmentImage(String equipmentImage) { this.equipmentImage = equipmentImage; }

    public BigDecimal getEquipmentDailyPrice() { return equipmentDailyPrice; }
    public void setEquipmentDailyPrice(BigDecimal equipmentDailyPrice) { this.equipmentDailyPrice = equipmentDailyPrice; }

    public Long getOwnerId() { return ownerId; }
    public void setOwnerId(Long ownerId) { this.ownerId = ownerId; }

    public String getOwnerName() { return ownerName; }
    public void setOwnerName(String ownerName) { this.ownerName = ownerName; }

    public Long getRenterId() { return renterId; }
    public void setRenterId(Long renterId) { this.renterId = renterId; }

    public String getRenterName() { return renterName; }
    public void setRenterName(String renterName) { this.renterName = renterName; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }

    public LocalDateTime getLastMessageAt() { return lastMessageAt; }
    public void setLastMessageAt(LocalDateTime lastMessageAt) { this.lastMessageAt = lastMessageAt; }

    public static ConversationResponseBuilder builder() {
        return new ConversationResponseBuilder();
    }

    public static class ConversationResponseBuilder {
        private Long id;
        private Long equipmentId;
        private String equipmentTitle;
        private String equipmentImage;
        private BigDecimal equipmentDailyPrice;
        private Long ownerId;
        private String ownerName;
        private Long renterId;
        private String renterName;
        private LocalDateTime createdAt;
        private LocalDateTime updatedAt;
        private LocalDateTime lastMessageAt;

        public ConversationResponseBuilder id(Long id) {
            this.id = id;
            return this;
        }

        public ConversationResponseBuilder equipmentId(Long equipmentId) {
            this.equipmentId = equipmentId;
            return this;
        }

        public ConversationResponseBuilder equipmentTitle(String equipmentTitle) {
            this.equipmentTitle = equipmentTitle;
            return this;
        }

        public ConversationResponseBuilder equipmentImage(String equipmentImage) {
            this.equipmentImage = equipmentImage;
            return this;
        }

        public ConversationResponseBuilder equipmentDailyPrice(BigDecimal equipmentDailyPrice) {
            this.equipmentDailyPrice = equipmentDailyPrice;
            return this;
        }

        public ConversationResponseBuilder ownerId(Long ownerId) {
            this.ownerId = ownerId;
            return this;
        }

        public ConversationResponseBuilder ownerName(String ownerName) {
            this.ownerName = ownerName;
            return this;
        }

        public ConversationResponseBuilder renterId(Long renterId) {
            this.renterId = renterId;
            return this;
        }

        public ConversationResponseBuilder renterName(String renterName) {
            this.renterName = renterName;
            return this;
        }

        public ConversationResponseBuilder createdAt(LocalDateTime createdAt) {
            this.createdAt = createdAt;
            return this;
        }

        public ConversationResponseBuilder updatedAt(LocalDateTime updatedAt) {
            this.updatedAt = updatedAt;
            return this;
        }

        public ConversationResponseBuilder lastMessageAt(LocalDateTime lastMessageAt) {
            this.lastMessageAt = lastMessageAt;
            return this;
        }

        public ConversationResponse build() {
            ConversationResponse res = new ConversationResponse();
            res.setId(id);
            res.setEquipmentId(equipmentId);
            res.setEquipmentTitle(equipmentTitle);
            res.setEquipmentImage(equipmentImage);
            res.setEquipmentDailyPrice(equipmentDailyPrice);
            res.setOwnerId(ownerId);
            res.setOwnerName(ownerName);
            res.setRenterId(renterId);
            res.setRenterName(renterName);
            res.setCreatedAt(createdAt);
            res.setUpdatedAt(updatedAt);
            res.setLastMessageAt(lastMessageAt);
            return res;
        }
    }
}
