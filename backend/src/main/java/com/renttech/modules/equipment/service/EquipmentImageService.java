package com.renttech.modules.equipment.service;

import com.renttech.exception.*;
import com.renttech.modules.equipment.dto.EquipmentImageResponse;
import com.renttech.modules.equipment.entity.Equipment;
import com.renttech.modules.equipment.entity.EquipmentImage;
import com.renttech.modules.equipment.mapper.EquipmentImageMapper;
import com.renttech.modules.equipment.repository.EquipmentImageRepository;
import com.renttech.modules.equipment.repository.EquipmentRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class EquipmentImageService {

    private final EquipmentImageRepository equipmentImageRepository;
    private final EquipmentRepository equipmentRepository;
    private final StorageService storageService;
    private final EquipmentImageMapper equipmentImageMapper;

    public EquipmentImageService(EquipmentImageRepository equipmentImageRepository,
                                 EquipmentRepository equipmentRepository,
                                 StorageService storageService,
                                 EquipmentImageMapper equipmentImageMapper) {
        this.equipmentImageRepository = equipmentImageRepository;
        this.equipmentRepository = equipmentRepository;
        this.storageService = storageService;
        this.equipmentImageMapper = equipmentImageMapper;
    }

    @Transactional
    public EquipmentImageResponse uploadImage(Long equipmentId, MultipartFile file, String email) {
        if (file == null || file.isEmpty()) {
            throw new InvalidImageException("Cannot store empty file");
        }

        Equipment equipment = equipmentRepository.findActiveById(equipmentId)
                .orElseThrow(() -> new EquipmentNotFoundException("Equipment listing not found with ID: " + equipmentId));

        // Rule: Only the owner may upload images
        if (!equipment.getOwner().getEmail().equals(email)) {
            throw new UnauthorizedImageAccessException("You do not have permission to upload images for this equipment listing");
        }

        if (!equipment.getOwner().isKycVerified()) {
            throw new UnauthorizedKYCAccessException("KYC verification approved status is required to upload images for this equipment listing");
        }

        // Validate Format: JPG, JPEG, PNG, WEBP only
        String contentType = file.getContentType();
        if (contentType == null || !(contentType.equalsIgnoreCase("image/jpeg") ||
                                     contentType.equalsIgnoreCase("image/jpg") ||
                                     contentType.equalsIgnoreCase("image/png") ||
                                     contentType.equalsIgnoreCase("image/webp"))) {
            throw new InvalidImageException("Unsupported file type. Only JPG, JPEG, PNG, and WEBP formats are allowed");
        }

        // Validate Size: Max 5 MB (5242880 bytes)
        if (file.getSize() > 5242880) {
            throw new InvalidImageException("File size exceeds the maximum limit of 5 MB");
        }

        // Validate Count: Max 5 images per equipment
        long currentCount = equipmentImageRepository.countByEquipmentId(equipmentId);
        if (currentCount >= 5) {
            throw new MaximumImageLimitException("Maximum limit of 5 images per equipment listing has been reached");
        }

        try {
            String subDirectory = "equipment/" + equipmentId;
            String uploadResult = storageService.storeFile(file, subDirectory);
            String[] parts = uploadResult.split(";");
            String secureUrl = parts[0];
            String publicId = parts[1];

            EquipmentImage image = EquipmentImage.builder()
                    .equipment(equipment)
                    .fileName(publicId)
                    .originalFileName(file.getOriginalFilename())
                    .contentType(contentType)
                    .filePath(secureUrl)
                    .fileSize(file.getSize())
                    .uploadedAt(LocalDateTime.now())
                    .build();

            EquipmentImage savedImage = equipmentImageRepository.save(image);
            return equipmentImageMapper.toResponse(savedImage);

        } catch (IOException e) {
            throw new ImageUploadException("Failed to store image file on Cloudinary: " + e.getMessage());
        }
    }

    @Transactional
    public void deleteImage(Long equipmentId, Long imageId, String email) {
        EquipmentImage image = equipmentImageRepository.findById(imageId)
                .orElseThrow(() -> new ResourceNotFoundException("Equipment image not found with ID: " + imageId));

        if (!image.getEquipment().getId().equals(equipmentId)) {
            throw new ResourceNotFoundException("Image ID " + imageId + " does not belong to equipment listing " + equipmentId);
        }

        // Rule: Only the owner may delete images
        if (!image.getEquipment().getOwner().getEmail().equals(email)) {
            throw new UnauthorizedImageAccessException("You do not have permission to delete images for this equipment listing");
        }

        try {
            // Delete file on Cloudinary
            storageService.deleteFile(image.getFilePath() + ";" + image.getFileName());
            // Delete record
            equipmentImageRepository.delete(image);
        } catch (IOException e) {
            throw new ImageUploadException("Failed to delete file from Cloudinary: " + e.getMessage());
        }
    }

    @Transactional(readOnly = true)
    public List<EquipmentImageResponse> getImagesForEquipment(Long equipmentId) {
        // Verify equipment exists and is not soft deleted
        equipmentRepository.findActiveById(equipmentId)
                .orElseThrow(() -> new EquipmentNotFoundException("Equipment listing not found with ID: " + equipmentId));

        return equipmentImageRepository.findByEquipmentId(equipmentId).stream()
                .map(equipmentImageMapper::toResponse)
                .collect(Collectors.toList());
    }
}
