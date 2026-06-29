package com.renttech.modules.equipment.service;

import com.renttech.exception.EquipmentNotFoundException;
import com.renttech.exception.ResourceNotFoundException;
import com.renttech.exception.UnauthorizedEquipmentAccessException;
import com.renttech.modules.equipment.dto.EquipmentRequest;
import com.renttech.modules.equipment.dto.EquipmentResponse;
import com.renttech.modules.equipment.entity.AvailabilityStatus;
import com.renttech.modules.equipment.entity.Equipment;
import com.renttech.modules.equipment.mapper.EquipmentMapper;
import com.renttech.modules.equipment.repository.EquipmentRepository;
import com.renttech.modules.user.entity.User;
import com.renttech.modules.user.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class EquipmentService {

    private final EquipmentRepository equipmentRepository;
    private final UserRepository userRepository;
    private final EquipmentMapper equipmentMapper;

    public EquipmentService(EquipmentRepository equipmentRepository, UserRepository userRepository,
                            EquipmentMapper equipmentMapper) {
        this.equipmentRepository = equipmentRepository;
        this.userRepository = userRepository;
        this.equipmentMapper = equipmentMapper;
    }

    @Transactional
    public EquipmentResponse createEquipment(EquipmentRequest request, String email) {
        User owner = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + email));

        Equipment equipment = equipmentMapper.toEntity(request, owner);
        Equipment savedEquipment = equipmentRepository.save(equipment);
        return equipmentMapper.toResponse(savedEquipment);
    }

    @Transactional
    public EquipmentResponse updateEquipment(Long id, EquipmentRequest request, String email) {
        Equipment equipment = equipmentRepository.findById(id)
                .orElseThrow(() -> new EquipmentNotFoundException("Equipment listing not found with ID: " + id));

        if (!equipment.getOwner().getEmail().equals(email)) {
            throw new UnauthorizedEquipmentAccessException("You do not have permission to modify this equipment listing");
        }

        // Apply updates
        equipment.setTitle(request.getTitle());
        equipment.setDescription(request.getDescription());
        equipment.setCategory(request.getCategory());
        equipment.setBrand(request.getBrand());
        equipment.setModel(request.getModel());
        equipment.setEquipmentCondition(request.getEquipmentCondition());
        equipment.setDailyRentalPrice(request.getDailyRentalPrice());
        equipment.setSecurityDeposit(request.getSecurityDeposit());
        equipment.setCity(request.getCity());
        equipment.setArea(request.getArea());

        if (request.getAvailabilityStatus() != null) {
            try {
                equipment.setAvailabilityStatus(AvailabilityStatus.valueOf(request.getAvailabilityStatus().toUpperCase()));
            } catch (IllegalArgumentException e) {
                // Keep existing status if invalid string is provided
            }
        }

        Equipment updatedEquipment = equipmentRepository.save(equipment);
        return equipmentMapper.toResponse(updatedEquipment);
    }

    @Transactional
    public void deleteEquipment(Long id, String email) {
        Equipment equipment = equipmentRepository.findById(id)
                .orElseThrow(() -> new EquipmentNotFoundException("Equipment listing not found with ID: " + id));

        if (!equipment.getOwner().getEmail().equals(email)) {
            throw new UnauthorizedEquipmentAccessException("You do not have permission to delete this equipment listing");
        }

        equipmentRepository.delete(equipment);
    }

    @Transactional(readOnly = true)
    public EquipmentResponse getEquipmentById(Long id) {
        Equipment equipment = equipmentRepository.findById(id)
                .orElseThrow(() -> new EquipmentNotFoundException("Equipment listing not found with ID: " + id));
        return equipmentMapper.toResponse(equipment);
    }

    @Transactional(readOnly = true)
    public List<EquipmentResponse> getAllEquipment() {
        return equipmentRepository.findAllAvailable().stream()
                .map(equipmentMapper::toResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<EquipmentResponse> getMyEquipment(String email) {
        return equipmentRepository.findByOwnerEmail(email).stream()
                .map(equipmentMapper::toResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<EquipmentResponse> searchEquipment(String category, String city, String status) {
        AvailabilityStatus enumStatus = null;
        if (status != null && !status.isBlank()) {
            try {
                enumStatus = AvailabilityStatus.valueOf(status.toUpperCase());
            } catch (IllegalArgumentException e) {
                // If invalid status string is provided, filter out by setting to invalid value or handling gracefully.
                // We default to returning empty list or skipping filtering on status. Setting status to null skips filter.
            }
        }

        String catQuery = (category == null || category.isBlank()) ? null : category;
        String cityQuery = (city == null || city.isBlank()) ? null : city;

        return equipmentRepository.searchEquipment(catQuery, cityQuery, enumStatus).stream()
                .map(equipmentMapper::toResponse)
                .collect(Collectors.toList());
    }
}
