package com.renttech.modules.equipment.service;

import com.renttech.exception.*;
import com.renttech.modules.equipment.dto.EquipmentRequest;
import com.renttech.modules.equipment.dto.EquipmentResponse;
import com.renttech.modules.equipment.entity.AvailabilityStatus;
import com.renttech.modules.equipment.entity.Equipment;
import com.renttech.modules.equipment.mapper.EquipmentMapper;
import com.renttech.modules.equipment.repository.EquipmentRepository;
import com.renttech.modules.user.entity.User;
import com.renttech.modules.user.entity.AccountStatus;
import com.renttech.modules.user.repository.UserRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@Service
public class EquipmentService {

    private static final Logger logger = LoggerFactory.getLogger(EquipmentService.class);

    private final EquipmentRepository equipmentRepository;
    private final UserRepository userRepository;
    private final EquipmentMapper equipmentMapper;
    private final com.renttech.modules.equipment.repository.EquipmentImageRepository equipmentImageRepository;
    private final com.renttech.modules.booking.repository.BookingRepository bookingRepository;
    private final StorageService storageService;

    public EquipmentService(EquipmentRepository equipmentRepository, UserRepository userRepository,
                            EquipmentMapper equipmentMapper,
                            com.renttech.modules.equipment.repository.EquipmentImageRepository equipmentImageRepository,
                            com.renttech.modules.booking.repository.BookingRepository bookingRepository,
                            StorageService storageService) {
        this.equipmentRepository = equipmentRepository;
        this.userRepository = userRepository;
        this.equipmentMapper = equipmentMapper;
        this.equipmentImageRepository = equipmentImageRepository;
        this.bookingRepository = bookingRepository;
        this.storageService = storageService;
    }

    @Transactional
    public EquipmentResponse createEquipment(EquipmentRequest request, String email) {
        User owner = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + email));

        if (owner.getStatus() == AccountStatus.SUSPENDED) {
            throw new AccountSuspendedException("Suspended users cannot create equipment listings.");
        }

        if (!owner.isKycVerified()) {
            throw new UnauthorizedKYCAccessException("KYC verification approved status is required to create equipment listings");
        }

        Equipment equipment = equipmentMapper.toEntity(request, owner);
        Equipment savedEquipment = equipmentRepository.save(equipment);
        logger.info("User {} listed new equipment ID {} - Title: {}", email, savedEquipment.getId(), savedEquipment.getTitle());
        return equipmentMapper.toResponse(savedEquipment);
    }

    @Transactional
    public EquipmentResponse updateEquipment(Long id, EquipmentRequest request, String email) {
        Equipment equipment = equipmentRepository.findActiveById(id)
                .orElseThrow(() -> new EquipmentNotFoundException("Equipment listing not found with ID: " + id));

        if (!equipment.getOwner().getEmail().equals(email)) {
            throw new UnauthorizedEquipmentAccessException("You do not have permission to modify this equipment listing");
        }

        if (!equipment.getOwner().isKycVerified()) {
            throw new UnauthorizedKYCAccessException("KYC verification approved status is required to update equipment listings");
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
        equipment.setLatitude(request.getLatitude());
        equipment.setLongitude(request.getLongitude());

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
        Equipment equipment = equipmentRepository.findActiveById(id)
                .orElseThrow(() -> new EquipmentNotFoundException("Equipment listing not found with ID: " + id));

        if (!equipment.getOwner().getEmail().equals(email)) {
            throw new UnauthorizedEquipmentAccessException("You do not have permission to delete this equipment listing");
        }

        boolean hasActiveBookings = bookingRepository.existsByEquipmentIdAndBookingStatusIn(
                id,
                List.of(
                        com.renttech.modules.booking.entity.BookingStatus.ACCEPTED,
                        com.renttech.modules.booking.entity.BookingStatus.PAYMENT_PENDING,
                        com.renttech.modules.booking.entity.BookingStatus.CONFIRMED
                )
        );
        if (hasActiveBookings) {
            throw new InvalidBookingException("Cannot delete equipment while there are accepted or confirmed active bookings.");
        }

        // Delete all images from storage and clear DB records to prevent orphans
        List<com.renttech.modules.equipment.entity.EquipmentImage> images = equipmentImageRepository.findByEquipmentId(id);
        for (com.renttech.modules.equipment.entity.EquipmentImage image : images) {
            try {
                storageService.deleteFile(image.getFilePath() + ";" + image.getFileName());
                equipmentImageRepository.delete(image);
            } catch (Exception e) {
                logger.error("Failed to delete storage asset '{}' for deleted equipment: {}", image.getFilePath(), e.getMessage());
            }
        }

        // Rule: Soft Delete listing. Mark as INACTIVE & deleted = true
        equipment.setDeleted(true);
        equipment.setAvailabilityStatus(AvailabilityStatus.INACTIVE);
        equipmentRepository.save(equipment);
    }

    @Transactional(readOnly = true)
    public EquipmentResponse getEquipmentById(Long id) {
        Equipment equipment = equipmentRepository.findActiveById(id)
                .orElseThrow(() -> new EquipmentNotFoundException("Equipment listing not found with ID: " + id));
        return equipmentMapper.toResponse(equipment);
    }

    @Transactional(readOnly = true)
    public Page<EquipmentResponse> getAllEquipment(Pageable pageable) {
        Page<Equipment> page = equipmentRepository.findAllAvailable(pageable);
        return page.map(equipmentMapper::toResponse);
    }

    @Transactional(readOnly = true)
    public List<EquipmentResponse> getMyEquipment(String email) {
        return equipmentRepository.findByOwnerEmail(email).stream()
                .map(equipmentMapper::toResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public Page<EquipmentResponse> searchEquipment(String category, String city, String status, Pageable pageable) {
        AvailabilityStatus enumStatus = null;
        if (status != null && !status.isBlank()) {
            try {
                enumStatus = AvailabilityStatus.valueOf(status.toUpperCase());
            } catch (IllegalArgumentException e) {
                // Return empty page or handle gracefully
            }
        }

        String catQuery = (category == null || category.isBlank()) ? null : category;
        String cityQuery = (city == null || city.isBlank()) ? null : city;

        Page<Equipment> page = equipmentRepository.searchEquipment(catQuery, cityQuery, enumStatus, pageable);
        return page.map(equipmentMapper::toResponse);
    }

    @Transactional(readOnly = true)
    public List<EquipmentResponse> getNearbyEquipment(Double latitude, Double longitude, Double radius, String category) {
        if (latitude == null || longitude == null) {
            throw new IllegalArgumentException("Latitude and longitude coordinates are required for nearby search");
        }
        if (radius == null || radius <= 0) {
            throw new IllegalArgumentException("Search radius must be positive and greater than zero");
        }

        String catQuery = (category == null || category.isBlank() || "all".equalsIgnoreCase(category)) ? null : category;
        
        List<Equipment> list = equipmentRepository.findNearbyEquipment(latitude, longitude, radius, catQuery, "AVAILABLE");
        
        return list.stream().map(e -> {
            EquipmentResponse resp = equipmentMapper.toResponse(e);
            double dist = calculateDistance(latitude, longitude, e.getLatitude(), e.getLongitude());
            resp.setDistance(dist);
            return resp;
        }).collect(Collectors.toList());
    }

    private double calculateDistance(double lat1, double lon1, Double lat2, Double lon2) {
        if (lat2 == null || lon2 == null) return 0.0;
        double earthRadius = 6371; // km
        double dLat = Math.toRadians(lat2 - lat1);
        double dLon = Math.toRadians(lon2 - lon1);
        double a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
                   Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2)) *
                   Math.sin(dLon / 2) * Math.sin(dLon / 2);
        double c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return earthRadius * c;
    }
}
