package com.renttech.modules.booking.controller;

import com.renttech.common.ApiResponse;
import com.renttech.modules.booking.dto.BookingRequest;
import com.renttech.modules.booking.dto.BookingResponse;
import com.renttech.modules.booking.service.BookingService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/bookings")
public class BookingController {

    private final BookingService bookingService;

    public BookingController(BookingService bookingService) {
        this.bookingService = bookingService;
    }

    @PostMapping
    public ResponseEntity<ApiResponse<BookingResponse>> createBooking(
            @Valid @RequestBody BookingRequest request,
            @AuthenticationPrincipal String email) {
        
        BookingResponse response = bookingService.createBooking(request, email);
        return new ResponseEntity<>(
                ApiResponse.success("Booking request created successfully", response),
                HttpStatus.CREATED
        );
    }

    @GetMapping("/my")
    public ResponseEntity<ApiResponse<List<BookingResponse>>> getMyBookings(
            @AuthenticationPrincipal String email) {
        
        List<BookingResponse> response = bookingService.getMyBookings(email);
        return ResponseEntity.ok(ApiResponse.success("Your booking requests retrieved successfully", response));
    }

    @GetMapping("/owner")
    public ResponseEntity<ApiResponse<List<BookingResponse>>> getOwnerBookings(
            @AuthenticationPrincipal String email) {
        
        List<BookingResponse> response = bookingService.getOwnerBookings(email);
        return ResponseEntity.ok(ApiResponse.success("Incoming booking requests retrieved successfully", response));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<BookingResponse>> getBookingById(
            @PathVariable Long id,
            @AuthenticationPrincipal String email) {
        
        BookingResponse response = bookingService.getBookingById(id, email);
        return ResponseEntity.ok(ApiResponse.success("Booking details retrieved successfully", response));
    }

    @PutMapping("/{id}/accept")
    public ResponseEntity<ApiResponse<BookingResponse>> acceptBooking(
            @PathVariable Long id,
            @AuthenticationPrincipal String email) {
        
        BookingResponse response = bookingService.acceptBooking(id, email);
        return ResponseEntity.ok(ApiResponse.success("Booking request accepted successfully", response));
    }

    @PutMapping("/{id}/reject")
    public ResponseEntity<ApiResponse<BookingResponse>> rejectBooking(
            @PathVariable Long id,
            @AuthenticationPrincipal String email) {
        
        BookingResponse response = bookingService.rejectBooking(id, email);
        return ResponseEntity.ok(ApiResponse.success("Booking request rejected successfully", response));
    }

    @PutMapping("/{id}/cancel")
    public ResponseEntity<ApiResponse<BookingResponse>> cancelBooking(
            @PathVariable Long id,
            @AuthenticationPrincipal String email) {
        
        BookingResponse response = bookingService.cancelBooking(id, email);
        return ResponseEntity.ok(ApiResponse.success("Booking request cancelled successfully", response));
    }

    @PutMapping("/{id}/complete")
    public ResponseEntity<ApiResponse<BookingResponse>> completeBooking(
            @PathVariable Long id,
            @AuthenticationPrincipal String email) {
        
        BookingResponse response = bookingService.completeBooking(id, email);
        return ResponseEntity.ok(ApiResponse.success("Booking completed successfully", response));
    }

    @PostMapping("/{id}/check-in")
    public ResponseEntity<ApiResponse<BookingResponse>> uploadCheckInPhoto(
            @PathVariable Long id,
            @RequestParam("file") org.springframework.web.multipart.MultipartFile file,
            @AuthenticationPrincipal String email) {
        BookingResponse response = bookingService.uploadCheckInPhoto(id, file, email);
        return ResponseEntity.ok(ApiResponse.success("Check-in photo uploaded successfully", response));
    }

    @PostMapping("/{id}/check-out")
    public ResponseEntity<ApiResponse<BookingResponse>> uploadCheckOutPhoto(
            @PathVariable Long id,
            @RequestParam("file") org.springframework.web.multipart.MultipartFile file,
            @AuthenticationPrincipal String email) {
        BookingResponse response = bookingService.uploadCheckOutPhoto(id, file, email);
        return ResponseEntity.ok(ApiResponse.success("Check-out photo uploaded successfully", response));
    }
}
