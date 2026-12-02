package com.renttech.modules.equipment.mapper;

import com.renttech.modules.equipment.dto.EquipmentRequest;
import com.renttech.modules.equipment.dto.EquipmentResponse;
import com.renttech.modules.equipment.entity.AvailabilityStatus;
import com.renttech.modules.equipment.entity.Equipment;
import com.renttech.modules.equipment.entity.EquipmentImage;
import com.renttech.modules.equipment.repository.EquipmentImageRepository;
import com.renttech.modules.user.entity.User;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.stream.Collectors;

@Component
public class EquipmentMapper {

    private final EquipmentImageRepository equipmentImageRepository;

    public EquipmentMapper(EquipmentImageRepository equipmentImageRepository) {
        this.equipmentImageRepository = equipmentImageRepository;
    }

    public Equipment toEntity(EquipmentRequest request, User owner) {
        if (request == null) {
            return null;
        }

        AvailabilityStatus status = AvailabilityStatus.AVAILABLE;
        if (request.getAvailabilityStatus() != null) {
            try {
                status = AvailabilityStatus.valueOf(request.getAvailabilityStatus().toUpperCase());
            } catch (IllegalArgumentException e) {
                // Default to AVAILABLE if invalid
            }
        }

        return Equipment.builder()
                .title(request.getTitle())
                .description(request.getDescription())
                .category(request.getCategory())
                .brand(request.getBrand())
                .model(request.getModel())
                .equipmentCondition(request.getEquipmentCondition())
                .dailyRentalPrice(request.getDailyRentalPrice())
                .securityDeposit(request.getSecurityDeposit())
                .availabilityStatus(status)
                .city(request.getCity())
                .area(request.getArea())
                .owner(owner)
                .latitude(request.getLatitude())
                .longitude(request.getLongitude())
                .build();
    }

    public EquipmentResponse toResponse(Equipment entity) {
        if (entity == null) {
            return null;
        }

        List<String> imageUrls = equipmentImageRepository.findByEquipmentId(entity.getId()).stream()
                .map(img -> {
                    String path = img.getFilePath();
                    if (path != null && !path.startsWith("http://") && !path.startsWith("https://") && !path.startsWith("/")) {
                        return "/" + path;
                    }
                    return path;
                })
                .collect(Collectors.toList());

        return EquipmentResponse.builder()
                .id(entity.getId())
                .title(entity.getTitle())
                .description(entity.getDescription())
                .category(entity.getCategory())
                .brand(entity.getBrand())
                .model(entity.getModel())
                .equipmentCondition(entity.getEquipmentCondition())
                .dailyRentalPrice(entity.getDailyRentalPrice())
                .securityDeposit(entity.getSecurityDeposit())
                .availabilityStatus(entity.getAvailabilityStatus().name())
                .city(entity.getCity())
                .area(entity.getArea())
                .createdAt(entity.getCreatedAt())
                .updatedAt(entity.getUpdatedAt())
                .ownerId(entity.getOwner().getId())
                .ownerName(entity.getOwner().getFullName())
                .ownerEmail(entity.getOwner().getEmail())
                .ownerAverageRating(entity.getOwner().getAverageRating())
                .ownerTotalReviews(entity.getOwner().getTotalReviews())
                .latitude(entity.getLatitude())
                .longitude(entity.getLongitude())
                .imageUrls(imageUrls)
                .build();
    }
}
