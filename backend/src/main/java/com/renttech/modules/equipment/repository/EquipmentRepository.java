package com.renttech.modules.equipment.repository;

import com.renttech.modules.equipment.entity.AvailabilityStatus;
import com.renttech.modules.equipment.entity.Equipment;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface EquipmentRepository extends JpaRepository<Equipment, Long> {

    @Query("SELECT e FROM Equipment e WHERE e.owner.email = :email AND e.deleted = false")
    List<Equipment> findByOwnerEmail(@Param("email") String email);

    @Query("SELECT e FROM Equipment e WHERE e.availabilityStatus = 'AVAILABLE' AND e.deleted = false")
    Page<Equipment> findAllAvailable(Pageable pageable);

    @Query("SELECT e FROM Equipment e WHERE " +
           "(:category IS NULL OR LOWER(e.category) = LOWER(:category)) AND " +
           "(:city IS NULL OR LOWER(e.city) = LOWER(:city)) AND " +
           "(:status IS NULL OR e.availabilityStatus = :status) AND " +
           "e.deleted = false")
    Page<Equipment> searchEquipment(
            @Param("category") String category,
            @Param("city") String city,
            @Param("status") AvailabilityStatus status,
            Pageable pageable
    );

    @Query("SELECT e FROM Equipment e WHERE e.id = :id AND e.deleted = false")
    Optional<Equipment> findActiveById(@Param("id") Long id);

    long countByOwnerIdAndDeletedFalse(Long ownerId);

    long countByOwnerIdAndDeletedTrue(Long ownerId);

    long countByOwnerIdAndAvailabilityStatusAndDeletedFalse(Long ownerId, AvailabilityStatus status);

    long countByOwnerIdAndCreatedAtAfter(Long ownerId, java.time.LocalDateTime since);

    List<Equipment> findByOwnerId(Long ownerId);

    @Query(value = "SELECT *, " +
            "(6371 * acos(LEAST(1.0, GREATEST(-1.0, cos(radians(:latitude)) * cos(radians(latitude)) * cos(radians(longitude) - radians(:longitude)) + sin(radians(:latitude)) * sin(radians(latitude)))))) AS distance " +
            "FROM equipments " +
            "WHERE deleted = false AND availability_status = 'AVAILABLE' " +
            "AND latitude IS NOT NULL AND longitude IS NOT NULL " +
            "AND (:category IS NULL OR LOWER(category) = LOWER(:category)) " +
            "AND (:status IS NULL OR availability_status = :status) " +
            "HAVING distance <= :radius " +
            "ORDER BY distance ASC", nativeQuery = true)
    List<Equipment> findNearbyEquipment(
            @Param("latitude") Double latitude,
            @Param("longitude") Double longitude,
            @Param("radius") Double radius,
            @Param("category") String category,
            @Param("status") String status
    );

    @org.springframework.data.jpa.repository.Lock(jakarta.persistence.LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT e FROM Equipment e WHERE e.id = :id AND e.deleted = false")
    Optional<Equipment> findActiveByIdForUpdate(@Param("id") Long id);
}
