package com.renttech.modules.review.controller;

import com.renttech.common.ApiResponse;
import com.renttech.modules.review.dto.ReviewRequest;
import com.renttech.modules.review.dto.ReviewResponse;
import com.renttech.modules.review.service.ReviewService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
public class ReviewController {

    private final ReviewService reviewService;

    public ReviewController(ReviewService reviewService) {
        this.reviewService = reviewService;
    }

    @PostMapping("/reviews")
    public ResponseEntity<ApiResponse<ReviewResponse>> createReview(
            @Valid @RequestBody ReviewRequest request,
            @AuthenticationPrincipal String email) {
        
        ReviewResponse response = reviewService.createReview(request, email);
        return new ResponseEntity<>(
                ApiResponse.success("Review submitted successfully", response),
                HttpStatus.CREATED
        );
    }

    @GetMapping("/reviews/user/{id}")
    public ResponseEntity<ApiResponse<List<ReviewResponse>>> getReviewsForUser(
            @PathVariable Long id) {
        
        List<ReviewResponse> response = reviewService.getReviewsForUser(id);
        return ResponseEntity.ok(ApiResponse.success("User reviews retrieved successfully", response));
    }

    @GetMapping("/reviews/equipment/{equipmentId}")
    public ResponseEntity<ApiResponse<List<ReviewResponse>>> getReviewsForEquipment(
            @PathVariable Long equipmentId) {
        
        List<ReviewResponse> response = reviewService.getReviewsForEquipment(equipmentId);
        return ResponseEntity.ok(ApiResponse.success("Equipment reviews retrieved successfully", response));
    }

    @DeleteMapping("/admin/reviews/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteReviewByAdmin(
            @PathVariable Long id,
            @AuthenticationPrincipal String email) {
        
        reviewService.deleteReviewByAdmin(id, email);
        return ResponseEntity.ok(ApiResponse.success("Review deleted successfully by admin", null));
    }
}
