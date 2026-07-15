package com.renttech.modules.booking.entity;

import com.renttech.modules.equipment.entity.Equipment;
import com.renttech.modules.user.entity.User;
import jakarta.persistence.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "bookings")
public class Booking {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "equipment_id", nullable = false)
    private Equipment equipment;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "renter_id", nullable = false)
    private User renter;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "owner_id", nullable = false)
    private User owner;

    @Column(name = "start_date", nullable = false)
    private LocalDate startDate;

    @Column(name = "end_date", nullable = false)
    private LocalDate endDate;

    @Column(name = "total_price", nullable = false)
    private BigDecimal totalPrice;

    @Enumerated(EnumType.STRING)
    @Column(name = "booking_status", nullable = false)
    private BookingStatus bookingStatus;

    @Column(name = "check_in_photo_path")
    private String checkInPhotoPath;

    @Column(name = "check_out_photo_path")
    private String checkOutPhotoPath;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @Version
    private Integer version;

    public Booking() {}

    public Booking(Long id, Equipment equipment, User renter, User owner, LocalDate startDate, LocalDate endDate,
                   BigDecimal totalPrice, BookingStatus bookingStatus, String checkInPhotoPath, String checkOutPhotoPath,
                   LocalDateTime createdAt, LocalDateTime updatedAt) {
        this.id = id;
        this.equipment = equipment;
        this.renter = renter;
        this.owner = owner;
        this.startDate = startDate;
        this.endDate = endDate;
        this.totalPrice = totalPrice;
        this.bookingStatus = bookingStatus;
        this.checkInPhotoPath = checkInPhotoPath;
        this.checkOutPhotoPath = checkOutPhotoPath;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
    }

    public Booking(Long id, Equipment equipment, User renter, User owner, LocalDate startDate, LocalDate endDate,
                   BigDecimal totalPrice, BookingStatus bookingStatus, String checkInPhotoPath, String checkOutPhotoPath,
                   LocalDateTime createdAt, LocalDateTime updatedAt, Integer version) {
        this(id, equipment, renter, owner, startDate, endDate, totalPrice, bookingStatus, checkInPhotoPath, checkOutPhotoPath, createdAt, updatedAt);
        this.version = version;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Equipment getEquipment() {
        return equipment;
    }

    public void setEquipment(Equipment equipment) {
        this.equipment = equipment;
    }

    public User getRenter() {
        return renter;
    }

    public void setRenter(User renter) {
        this.renter = renter;
    }

    public User getOwner() {
        return owner;
    }

    public void setOwner(User owner) {
        this.owner = owner;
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

    public BookingStatus getBookingStatus() {
        return bookingStatus;
    }

    public void setBookingStatus(BookingStatus bookingStatus) {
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

    public Integer getVersion() {
        return version;
    }

    public void setVersion(Integer version) {
        this.version = version;
    }

    // Builder
    public static BookingBuilder builder() {
        return new BookingBuilder();
    }

    public static class BookingBuilder {
        private Long id;
        private Equipment equipment;
        private User renter;
        private User owner;
        private LocalDate startDate;
        private LocalDate endDate;
        private BigDecimal totalPrice;
        private BookingStatus bookingStatus;
        private String checkInPhotoPath;
        private String checkOutPhotoPath;
        private LocalDateTime createdAt;
        private LocalDateTime updatedAt;
        private Integer version;

        public BookingBuilder id(Long id) {
            this.id = id;
            return this;
        }

        public BookingBuilder equipment(Equipment equipment) {
            this.equipment = equipment;
            return this;
        }

        public BookingBuilder renter(User renter) {
            this.renter = renter;
            return this;
        }

        public BookingBuilder owner(User owner) {
            this.owner = owner;
            return this;
        }

        public BookingBuilder startDate(LocalDate startDate) {
            this.startDate = startDate;
            return this;
        }

        public BookingBuilder endDate(LocalDate endDate) {
            this.endDate = endDate;
            return this;
        }

        public BookingBuilder totalPrice(BigDecimal totalPrice) {
            this.totalPrice = totalPrice;
            return this;
        }

        public BookingBuilder bookingStatus(BookingStatus bookingStatus) {
            this.bookingStatus = bookingStatus;
            return this;
        }

        public BookingBuilder checkInPhotoPath(String checkInPhotoPath) {
            this.checkInPhotoPath = checkInPhotoPath;
            return this;
        }

        public BookingBuilder checkOutPhotoPath(String checkOutPhotoPath) {
            this.checkOutPhotoPath = checkOutPhotoPath;
            return this;
        }

        public BookingBuilder createdAt(LocalDateTime createdAt) {
            this.createdAt = createdAt;
            return this;
        }

        public BookingBuilder updatedAt(LocalDateTime updatedAt) {
            this.updatedAt = updatedAt;
            return this;
        }

        public BookingBuilder version(Integer version) {
            this.version = version;
            return this;
        }

        public Booking build() {
            return new Booking(id, equipment, renter, owner, startDate, endDate, totalPrice, bookingStatus, checkInPhotoPath, checkOutPhotoPath, createdAt, updatedAt, version);
        }
    }
}
