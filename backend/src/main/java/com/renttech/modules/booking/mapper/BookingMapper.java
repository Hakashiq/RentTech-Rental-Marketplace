package com.renttech.modules.booking.mapper;

import com.renttech.modules.booking.dto.BookingResponse;
import com.renttech.modules.booking.entity.Booking;
import org.springframework.stereotype.Component;

@Component
public class BookingMapper {

    public BookingResponse toResponse(Booking entity) {
        if (entity == null) {
            return null;
        }

        return BookingResponse.builder()
                .id(entity.getId())
                .equipmentId(entity.getEquipment().getId())
                .equipmentTitle(entity.getEquipment().getTitle())
                .renterId(entity.getRenter().getId())
                .renterEmail(entity.getRenter().getEmail())
                .renterName(entity.getRenter().getFullName())
                .ownerId(entity.getOwner().getId())
                .ownerEmail(entity.getOwner().getEmail())
                .ownerName(entity.getOwner().getFullName())
                .startDate(entity.getStartDate())
                .endDate(entity.getEndDate())
                .totalPrice(entity.getTotalPrice())
                .equipmentSecurityDeposit(entity.getEquipment().getSecurityDeposit())
                .bookingStatus(entity.getBookingStatus().name())
                .checkInPhotoPath(entity.getCheckInPhotoPath())
                .checkOutPhotoPath(entity.getCheckOutPhotoPath())
                .createdAt(entity.getCreatedAt())
                .updatedAt(entity.getUpdatedAt())
                .build();
    }
}
