package com.renttech.modules.booking.repository;

import com.renttech.modules.booking.entity.Booking;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface BookingRepository extends JpaRepository<Booking, Long> {

    @Query("SELECT b FROM Booking b WHERE b.renter.email = :email")
    List<Booking> findByRenterEmail(@Param("email") String email);

    @Query("SELECT b FROM Booking b WHERE b.owner.email = :email")
    List<Booking> findByOwnerEmail(@Param("email") String email);

    @Query("SELECT b FROM Booking b WHERE b.equipment.id = :equipId " +
           "AND b.bookingStatus IN ('ACCEPTED', 'PAYMENT_PENDING', 'CONFIRMED') " +
           "AND b.startDate < :endDate AND b.endDate > :startDate")
    List<Booking> findOverlappingAcceptedBookings(
            @Param("equipId") Long equipId,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate
    );

    boolean existsByEquipmentIdAndBookingStatusIn(Long equipmentId, List<com.renttech.modules.booking.entity.BookingStatus> statuses);

    long countByRenterId(Long renterId);

    long countByOwnerId(Long ownerId);

    long countByRenterIdAndBookingStatusAndUpdatedAtAfter(Long renterId, com.renttech.modules.booking.entity.BookingStatus status, java.time.LocalDateTime since);

    List<Booking> findByRenterId(Long renterId);

    List<Booking> findByOwnerId(Long ownerId);

    List<Booking> findByRenterIdOrderByCreatedAtDesc(Long renterId);

    List<Booking> findByOwnerIdOrderByCreatedAtDesc(Long ownerId);
}
