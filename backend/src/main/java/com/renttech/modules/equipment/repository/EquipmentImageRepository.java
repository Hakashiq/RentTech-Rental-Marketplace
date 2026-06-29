package com.renttech.modules.equipment.repository;

import com.renttech.modules.equipment.entity.EquipmentImage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface EquipmentImageRepository extends JpaRepository<EquipmentImage, Long> {
    List<EquipmentImage> findByEquipmentId(Long equipmentId);
    long countByEquipmentId(Long equipmentId);
}
