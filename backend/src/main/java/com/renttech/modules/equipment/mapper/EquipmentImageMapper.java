package com.renttech.modules.equipment.mapper;

import com.renttech.modules.equipment.dto.EquipmentImageResponse;
import com.renttech.modules.equipment.entity.EquipmentImage;
import org.springframework.stereotype.Component;

@Component
public class EquipmentImageMapper {

    public EquipmentImageResponse toResponse(EquipmentImage entity) {
        if (entity == null) {
            return null;
        }

        String imageUrl = "/uploads/equipment/" + entity.getEquipment().getId() + "/" + entity.getFileName();

        return EquipmentImageResponse.builder()
                .id(entity.getId())
                .equipmentId(entity.getEquipment().getId())
                .fileName(entity.getFileName())
                .originalFileName(entity.getOriginalFileName())
                .contentType(entity.getContentType())
                .fileSize(entity.getFileSize())
                .imageUrl(imageUrl)
                .uploadedAt(entity.getUploadedAt())
                .build();
    }
}
