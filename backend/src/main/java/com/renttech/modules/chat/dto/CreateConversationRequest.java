package com.renttech.modules.chat.dto;

import jakarta.validation.constraints.NotNull;

public class CreateConversationRequest {

    @NotNull(message = "Equipment ID is required")
    private Long equipmentId;

    public CreateConversationRequest() {}

    public CreateConversationRequest(Long equipmentId) {
        this.equipmentId = equipmentId;
    }

    public Long getEquipmentId() { return equipmentId; }
    public void setEquipmentId(Long equipmentId) { this.equipmentId = equipmentId; }
}
