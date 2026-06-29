package com.renttech.modules.equipment.repository;

import com.renttech.modules.equipment.entity.AvailabilityStatus;
import com.renttech.modules.equipment.entity.Equipment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface EquipmentRepository extends JpaRepository<Equipment, Long> {

    @Query("SELECT e FROM Equipment e WHERE e.owner.email = :email")
    List<Equipment> findByOwnerEmail(@Param("email") String email);

    @Query("SELECT e FROM Equipment e WHERE e.availabilityStatus = 'AVAILABLE'")
    List<Equipment> findAllAvailable();

    @Query("SELECT e FROM Equipment e WHERE " +
           "(:category IS NULL OR LOWER(e.category) = LOWER(:category)) AND " +
           "(:city IS NULL OR LOWER(e.city) = LOWER(:city)) AND " +
           "(:status IS NULL OR e.availabilityStatus = :status)")
    List<Equipment> searchEquipment(
            @Param("category") String category,
            @Param("city") String city,
            @Param("status") AvailabilityStatus status
    );
}
