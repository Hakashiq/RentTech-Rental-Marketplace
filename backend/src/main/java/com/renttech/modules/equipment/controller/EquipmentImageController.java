package com.renttech.modules.equipment.controller;

import com.renttech.common.ApiResponse;
import com.renttech.modules.equipment.dto.EquipmentImageResponse;
import com.renttech.modules.equipment.service.EquipmentImageService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/equipment/{id}/images")
public class EquipmentImageController {

    private final EquipmentImageService equipmentImageService;

    public EquipmentImageController(EquipmentImageService equipmentImageService) {
        this.equipmentImageService = equipmentImageService;
    }

    @PostMapping
    public ResponseEntity<ApiResponse<EquipmentImageResponse>> uploadImage(
            @PathVariable Long id,
            @RequestParam("file") MultipartFile file,
            @AuthenticationPrincipal String email) {
        
        EquipmentImageResponse response = equipmentImageService.uploadImage(id, file, email);
        return ResponseEntity.ok(ApiResponse.success("Image uploaded successfully", response));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<EquipmentImageResponse>>> getImagesForEquipment(
            @PathVariable Long id) {
        
        List<EquipmentImageResponse> response = equipmentImageService.getImagesForEquipment(id);
        return ResponseEntity.ok(ApiResponse.success("Equipment images retrieved successfully", response));
    }

    @DeleteMapping("/{imageId}")
    public ResponseEntity<ApiResponse<Void>> deleteImage(
            @PathVariable Long id,
            @PathVariable Long imageId,
            @AuthenticationPrincipal String email) {
        
        equipmentImageService.deleteImage(id, imageId, email);
        return ResponseEntity.ok(ApiResponse.success("Equipment image deleted successfully"));
    }
}
