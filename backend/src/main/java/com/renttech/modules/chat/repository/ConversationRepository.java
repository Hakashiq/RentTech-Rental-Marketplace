package com.renttech.modules.chat.repository;

import com.renttech.modules.chat.entity.Conversation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ConversationRepository extends JpaRepository<Conversation, Long> {

    List<Conversation> findByOwnerIdOrRenterIdOrderByLastMessageAtDesc(Long ownerId, Long renterId);

    Optional<Conversation> findByEquipmentIdAndRenterId(Long equipmentId, Long renterId);

    boolean existsByEquipmentIdAndRenterId(Long equipmentId, Long renterId);

    @Query("SELECT c FROM Conversation c WHERE c.equipment.id = :equipmentId AND c.renter.id = :renterId")
    Optional<Conversation> findConversation(@Param("equipmentId") Long equipmentId, @Param("renterId") Long renterId);
}
