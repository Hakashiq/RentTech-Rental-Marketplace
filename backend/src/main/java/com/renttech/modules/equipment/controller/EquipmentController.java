package com.renttech.modules.equipment.controller;

import com.renttech.common.ApiResponse;
import com.renttech.modules.equipment.dto.EquipmentRequest;
import com.renttech.modules.equipment.dto.EquipmentResponse;
import com.renttech.modules.equipment.service.EquipmentService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/equipment")
public class EquipmentController {

    private final EquipmentService equipmentService;

    public EquipmentController(EquipmentService equipmentService) {
        this.equipmentService = equipmentService;
    }

    @PostMapping
    public ResponseEntity<ApiResponse<EquipmentResponse>> createEquipment(
            @Valid @RequestBody EquipmentRequest request,
            @AuthenticationPrincipal String email) {
        
        EquipmentResponse response = equipmentService.createEquipment(request, email);
        return new ResponseEntity<>(
                ApiResponse.success("Equipment listing created successfully", response),
                HttpStatus.CREATED
        );
    }

    @GetMapping
    public ResponseEntity<ApiResponse<Page<EquipmentResponse>>> getAllEquipment(
            @PageableDefault(size = 10, sort = "createdAt", direction = Sort.Direction.DESC) Pageable pageable) {
        
        Page<EquipmentResponse> response = equipmentService.getAllEquipment(pageable);
        return ResponseEntity.ok(ApiResponse.success("Equipment listings retrieved successfully", response));
    }

    @GetMapping("/my")
    public ResponseEntity<ApiResponse<List<EquipmentResponse>>> getMyEquipment(
            @AuthenticationPrincipal String email) {
        
        List<EquipmentResponse> response = equipmentService.getMyEquipment(email);
        return ResponseEntity.ok(ApiResponse.success("Your equipment listings retrieved successfully", response));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<EquipmentResponse>> getEquipmentById(@PathVariable Long id) {
        EquipmentResponse response = equipmentService.getEquipmentById(id);
        return ResponseEntity.ok(ApiResponse.success("Equipment details retrieved successfully", response));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<EquipmentResponse>> updateEquipment(
            @PathVariable Long id,
            @Valid @RequestBody EquipmentRequest request,
            @AuthenticationPrincipal String email) {
        
        EquipmentResponse response = equipmentService.updateEquipment(id, request, email);
        return ResponseEntity.ok(ApiResponse.success("Equipment listing updated successfully", response));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteEquipment(
            @PathVariable Long id,
            @AuthenticationPrincipal String email) {
        
        equipmentService.deleteEquipment(id, email);
        return ResponseEntity.ok(ApiResponse.success("Equipment listing deleted successfully"));
    }

    @GetMapping("/nearby")
    public ResponseEntity<ApiResponse<List<EquipmentResponse>>> getNearbyEquipment(
            @RequestParam Double lat,
            @RequestParam Double lng,
            @RequestParam Double radius,
            @RequestParam(required = false) String category) {
        
        List<EquipmentResponse> response = equipmentService.getNearbyEquipment(lat, lng, radius, category);
        return ResponseEntity.ok(ApiResponse.success("Nearby equipment listings retrieved successfully", response));
    }

    @GetMapping("/search")
    public ResponseEntity<ApiResponse<Page<EquipmentResponse>>> searchEquipment(
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String city,
            @RequestParam(required = false) String status,
            @PageableDefault(size = 10, sort = "createdAt", direction = Sort.Direction.DESC) Pageable pageable) {
        
        Page<EquipmentResponse> response = equipmentService.searchEquipment(category, city, status, pageable);
        return ResponseEntity.ok(ApiResponse.success("Equipment search results compiled successfully", response));
    }
}
