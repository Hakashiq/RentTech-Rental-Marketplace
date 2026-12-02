package com.renttech.modules.booking.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

public class BookingResponse {
    private Long id;
    private Long equipmentId;
    private String equipmentTitle;
    private Long renterId;
    private String renterEmail;
    private String renterName;
    private Long ownerId;
    private String ownerEmail;
    private String ownerName;
    private LocalDate startDate;
    private LocalDate endDate;
    private BigDecimal totalPrice;
    private BigDecimal equipmentSecurityDeposit;
    private String bookingStatus;
    private boolean hasReviewed;
    private String checkInPhotoPath;
    private String checkOutPhotoPath;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public BookingResponse() {}

    public BookingResponse(Long id, Long equipmentId, String equipmentTitle, Long renterId, String renterEmail,
                           String renterName, Long ownerId, String ownerEmail, String ownerName, LocalDate startDate,
                           LocalDate endDate, BigDecimal totalPrice, String bookingStatus, String checkInPhotoPath,
                           String checkOutPhotoPath, LocalDateTime createdAt, LocalDateTime updatedAt) {
        this.id = id;
        this.equipmentId = equipmentId;
        this.equipmentTitle = equipmentTitle;
        this.renterId = renterId;
        this.renterEmail = renterEmail;
        this.renterName = renterName;
        this.ownerId = ownerId;
        this.ownerEmail = ownerEmail;
        this.ownerName = ownerName;
        this.startDate = startDate;
        this.endDate = endDate;
        this.totalPrice = totalPrice;
        this.bookingStatus = bookingStatus;
        this.checkInPhotoPath = checkInPhotoPath;
        this.checkOutPhotoPath = checkOutPhotoPath;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getEquipmentId() {
        return equipmentId;
    }

    public void setEquipmentId(Long equipmentId) {
        this.equipmentId = equipmentId;
    }

    public String getEquipmentTitle() {
        return equipmentTitle;
    }

    public void setEquipmentTitle(String equipmentTitle) {
        this.equipmentTitle = equipmentTitle;
    }

    public Long getRenterId() {
        return renterId;
    }

    public void setRenterId(Long renterId) {
        this.renterId = renterId;
    }

    public String getRenterEmail() {
        return renterEmail;
    }

    public void setRenterEmail(String renterEmail) {
        this.renterEmail = renterEmail;
    }

    public String getRenterName() {
        return renterName;
    }

    public void setRenterName(String renterName) {
        this.renterName = renterName;
    }

    public Long getOwnerId() {
        return ownerId;
    }

    public void setOwnerId(Long ownerId) {
        this.ownerId = ownerId;
    }

    public String getOwnerEmail() {
        return ownerEmail;
    }

    public void setOwnerEmail(String ownerEmail) {
        this.ownerEmail = ownerEmail;
    }

    public String getOwnerName() {
        return ownerName;
    }

    public void setOwnerName(String ownerName) {
        this.ownerName = ownerName;
    }

    public LocalDate getStartDate() {
        return startDate;
    }

    public void setStartDate(LocalDate startDate) {
        this.startDate = startDate;
    }

    public LocalDate getEndDate() {
        return endDate;
    }

    public void setEndDate(LocalDate endDate) {
        this.endDate = endDate;
    }

    public BigDecimal getTotalPrice() {
        return totalPrice;
    }

    public void setTotalPrice(BigDecimal totalPrice) {
        this.totalPrice = totalPrice;
    }

    public BigDecimal getEquipmentSecurityDeposit() {
        return equipmentSecurityDeposit;
    }

    public void setEquipmentSecurityDeposit(BigDecimal equipmentSecurityDeposit) {
        this.equipmentSecurityDeposit = equipmentSecurityDeposit;
    }

    public boolean isHasReviewed() {
        return hasReviewed;
    }

    public void setHasReviewed(boolean hasReviewed) {
        this.hasReviewed = hasReviewed;
    }

    public String getBookingStatus() {
        return bookingStatus;
    }

    public void setBookingStatus(String bookingStatus) {
        this.bookingStatus = bookingStatus;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }

    public String getCheckInPhotoPath() {
        return checkInPhotoPath;
    }

    public void setCheckInPhotoPath(String checkInPhotoPath) {
        this.checkInPhotoPath = checkInPhotoPath;
    }

    public String getCheckOutPhotoPath() {
        return checkOutPhotoPath;
    }

    public void setCheckOutPhotoPath(String checkOutPhotoPath) {
        this.checkOutPhotoPath = checkOutPhotoPath;
    }

    // Builder
    public static BookingResponseBuilder builder() {
        return new BookingResponseBuilder();
    }

    public static class BookingResponseBuilder {
        private Long id;
        private Long equipmentId;
        private String equipmentTitle;
        private Long renterId;
        private String renterEmail;
        private String renterName;
        private Long ownerId;
        private String ownerEmail;
        private String ownerName;
        private LocalDate startDate;
        private LocalDate endDate;
        private BigDecimal totalPrice;
        private BigDecimal equipmentSecurityDeposit;
        private String bookingStatus;
        private boolean hasReviewed;
        private String checkInPhotoPath;
        private String checkOutPhotoPath;
        private LocalDateTime createdAt;
        private LocalDateTime updatedAt;

        public BookingResponseBuilder id(Long id) {
            this.id = id;
            return this;
        }

        public BookingResponseBuilder equipmentId(Long equipmentId) {
            this.equipmentId = equipmentId;
            return this;
        }

        public BookingResponseBuilder equipmentTitle(String equipmentTitle) {
            this.equipmentTitle = equipmentTitle;
            return this;
        }

        public BookingResponseBuilder renterId(Long renterId) {
            this.renterId = renterId;
            return this;
        }

        public BookingResponseBuilder renterEmail(String renterEmail) {
            this.renterEmail = renterEmail;
            return this;
        }

        public BookingResponseBuilder renterName(String renterName) {
            this.renterName = renterName;
            return this;
        }

        public BookingResponseBuilder ownerId(Long ownerId) {
            this.ownerId = ownerId;
            return this;
        }

        public BookingResponseBuilder ownerEmail(String ownerEmail) {
            this.ownerEmail = ownerEmail;
            return this;
        }

        public BookingResponseBuilder ownerName(String ownerName) {
            this.ownerName = ownerName;
            return this;
        }

        public BookingResponseBuilder startDate(LocalDate startDate) {
            this.startDate = startDate;
            return this;
        }

        public BookingResponseBuilder endDate(LocalDate endDate) {
            this.endDate = endDate;
            return this;
        }

        public BookingResponseBuilder totalPrice(BigDecimal totalPrice) {
            this.totalPrice = totalPrice;
            return this;
        }

        public BookingResponseBuilder equipmentSecurityDeposit(BigDecimal equipmentSecurityDeposit) {
            this.equipmentSecurityDeposit = equipmentSecurityDeposit;
            return this;
        }

        public BookingResponseBuilder hasReviewed(boolean hasReviewed) {
            this.hasReviewed = hasReviewed;
            return this;
        }

        public BookingResponseBuilder bookingStatus(String bookingStatus) {
            this.bookingStatus = bookingStatus;
            return this;
        }

        public BookingResponseBuilder checkInPhotoPath(String checkInPhotoPath) {
            this.checkInPhotoPath = checkInPhotoPath;
            return this;
        }

        public BookingResponseBuilder checkOutPhotoPath(String checkOutPhotoPath) {
            this.checkOutPhotoPath = checkOutPhotoPath;
            return this;
        }

        public BookingResponseBuilder createdAt(LocalDateTime createdAt) {
            this.createdAt = createdAt;
            return this;
        }

        public BookingResponseBuilder updatedAt(LocalDateTime updatedAt) {
            this.updatedAt = updatedAt;
            return this;
        }

        public BookingResponse build() {
            BookingResponse response = new BookingResponse(id, equipmentId, equipmentTitle, renterId, renterEmail, renterName,
                    ownerId, ownerEmail, ownerName, startDate, endDate, totalPrice, bookingStatus,
                    checkInPhotoPath, checkOutPhotoPath, createdAt, updatedAt);
            response.setEquipmentSecurityDeposit(equipmentSecurityDeposit);
            response.setHasReviewed(hasReviewed);
            return response;
        }
    }
}
