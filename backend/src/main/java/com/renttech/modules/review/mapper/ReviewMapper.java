package com.renttech.modules.review.mapper;

import com.renttech.modules.review.dto.ReviewResponse;
import com.renttech.modules.review.entity.Review;
import org.springframework.stereotype.Component;

@Component
public class ReviewMapper {

    public ReviewResponse toResponse(Review entity) {
        if (entity == null) {
            return null;
        }

        return ReviewResponse.builder()
                .id(entity.getId())
                .bookingId(entity.getBooking().getId())
                .equipmentId(entity.getBooking().getEquipment().getId())
                .equipmentTitle(entity.getBooking().getEquipment().getTitle())
                .reviewerId(entity.getReviewer().getId())
                .reviewerName(entity.getReviewer().getFullName())
                .reviewerEmail(entity.getReviewer().getEmail())
                .revieweeId(entity.getReviewee().getId())
                .revieweeName(entity.getReviewee().getFullName())
                .revieweeEmail(entity.getReviewee().getEmail())
                .rating(entity.getRating())
                .comment(entity.getComment())
                .createdAt(entity.getCreatedAt())
                .build();
    }
}
