package com.renttech.modules.review.service;

import com.renttech.exception.*;
import com.renttech.modules.booking.entity.Booking;
import com.renttech.modules.booking.entity.BookingStatus;
import com.renttech.modules.booking.repository.BookingRepository;
import com.renttech.modules.notification.entity.NotificationType;
import com.renttech.modules.notification.service.NotificationService;
import com.renttech.modules.review.dto.ReviewRequest;
import com.renttech.modules.review.dto.ReviewResponse;
import com.renttech.modules.review.entity.Review;
import com.renttech.modules.review.mapper.ReviewMapper;
import com.renttech.modules.review.repository.ReviewRepository;
import com.renttech.modules.user.entity.User;
import com.renttech.modules.user.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class ReviewService {

    private final ReviewRepository reviewRepository;
    private final BookingRepository bookingRepository;
    private final UserRepository userRepository;
    private final ReviewMapper reviewMapper;
    private final NotificationService notificationService;

    public ReviewService(ReviewRepository reviewRepository, BookingRepository bookingRepository,
                         UserRepository userRepository, ReviewMapper reviewMapper,
                         NotificationService notificationService) {
        this.reviewRepository = reviewRepository;
        this.bookingRepository = bookingRepository;
        this.userRepository = userRepository;
        this.reviewMapper = reviewMapper;
        this.notificationService = notificationService;
    }

    @Transactional
    public ReviewResponse createReview(ReviewRequest request, String reviewerEmail) {
        User reviewer = userRepository.findByEmail(reviewerEmail)
                .orElseThrow(() -> new ResourceNotFoundException("Reviewer user not found with email: " + reviewerEmail));

        Booking booking = bookingRepository.findById(request.getBookingId())
                .orElseThrow(() -> new ResourceNotFoundException("Booking details not found with ID: " + request.getBookingId()));

        // Rule 1: Booking must be COMPLETED
        if (booking.getBookingStatus() != BookingStatus.COMPLETED) {
            throw new InvalidBookingException("Reviews can only be submitted after a booking has been marked as COMPLETED");
        }

        // Rule 2: Reviewer must have participated in the booking
        boolean isRenter = booking.getRenter().getEmail().equals(reviewerEmail);
        boolean isOwner = booking.getOwner().getEmail().equals(reviewerEmail);

        if (!isRenter && !isOwner) {
            throw new UnauthorizedBookingAccessException("You do not have permission to leave a review for this booking");
        }

        User reviewee = isRenter ? booking.getOwner() : booking.getRenter();

        // Rule 3: Cannot review oneself
        if (reviewer.getId().equals(reviewee.getId())) {
            throw new InvalidBookingException("You cannot submit a review for yourself");
        }

        // Rule 4: Rating constraints (1-5 whole numbers)
        if (request.getRating() < 1 || request.getRating() > 5) {
            throw new InvalidBookingException("Rating must be between 1 and 5 whole stars");
        }

        // Rule 5: Duplicate review prevention
        reviewRepository.findByBookingIdAndReviewerId(booking.getId(), reviewer.getId())
                .ifPresent(existing -> {
                    throw new BookingConflictException("You have already submitted a review for this booking request");
                });

        // Save Review
        Review review = Review.builder()
                .booking(booking)
                .reviewer(reviewer)
                .reviewee(reviewee)
                .rating(request.getRating())
                .comment(request.getComment())
                .build();

        Review savedReview = reviewRepository.save(review);

        // Recalculate Aggregates
        recalculateUserAggregates(reviewee.getId());

        // Notify Reviewee that they received a review rating
        notificationService.createNotification(
                reviewee,
                "New Review Rating Received",
                "You have received a new " + request.getRating() + "-star review from user: " + reviewer.getFullName() + ".",
                NotificationType.REVIEW_RECEIVED
        );

        return reviewMapper.toResponse(savedReview);
    }

    @Transactional
    public void deleteReviewByAdmin(Long id, String adminEmail) {
        User admin = userRepository.findByEmail(adminEmail)
                .orElseThrow(() -> new ResourceNotFoundException("Admin user not found"));

        if (!admin.getRole().getName().equals("ROLE_ADMIN")) {
            throw new UnauthorizedBookingAccessException("Only administrators are permitted to remove reviews");
        }

        Review review = reviewRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Review entry not found with ID: " + id));

        Long revieweeId = review.getReviewee().getId();
        
        reviewRepository.delete(review);

        // Recalculate Aggregates after deletion
        recalculateUserAggregates(revieweeId);
    }

    @Transactional(readOnly = true)
    public List<ReviewResponse> getReviewsForUser(Long userId) {
        // Validate user exists
        userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with ID: " + userId));

        return reviewRepository.findByRevieweeIdOrderByCreatedAtDesc(userId).stream()
                .map(reviewMapper::toResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<ReviewResponse> getReviewsForEquipment(Long equipmentId) {
        return reviewRepository.findByEquipmentIdOrderByCreatedAtDesc(equipmentId).stream()
                .map(reviewMapper::toResponse)
                .collect(Collectors.toList());
    }

    private void recalculateUserAggregates(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found for aggregate recalculation"));

        Double avg = reviewRepository.calculateAverageRatingForUser(userId);
        Integer count = reviewRepository.countReviewsForUser(userId);

        user.setAverageRating(avg != null ? avg : 0.0);
        user.setTotalReviews(count != null ? count : 0);

        userRepository.save(user);
    }
}
