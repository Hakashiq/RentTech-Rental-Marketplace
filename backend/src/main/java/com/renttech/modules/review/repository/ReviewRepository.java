package com.renttech.modules.review.repository;

import com.renttech.modules.review.entity.Review;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ReviewRepository extends JpaRepository<Review, Long> {

    List<Review> findByRevieweeIdOrderByCreatedAtDesc(Long revieweeId);

    @Query("SELECT r FROM Review r WHERE r.booking.equipment.id = :equipmentId ORDER BY r.createdAt DESC")
    List<Review> findByEquipmentIdOrderByCreatedAtDesc(@Param("equipmentId") Long equipmentId);

    Optional<Review> findByBookingIdAndReviewerId(Long bookingId, Long reviewerId);

    @Query("SELECT AVG(r.rating) FROM Review r WHERE r.reviewee.id = :userId")
    Double calculateAverageRatingForUser(@Param("userId") Long userId);

    @Query("SELECT COUNT(r) FROM Review r WHERE r.reviewee.id = :userId")
    Integer countReviewsForUser(@Param("userId") Long userId);

    List<Review> findByReviewerIdOrderByCreatedAtDesc(Long reviewerId);

    long countByRevieweeIdAndRating(Long revieweeId, int rating);
}
