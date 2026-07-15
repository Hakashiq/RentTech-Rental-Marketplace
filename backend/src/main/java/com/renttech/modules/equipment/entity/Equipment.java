package com.renttech.modules.equipment.entity;

import com.renttech.modules.user.entity.User;
import jakarta.persistence.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "equipments")
public class Equipment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String title;

    @Column(columnDefinition = "TEXT", nullable = false)
    private String description;

    @Column(nullable = false)
    private String category;

    private String brand;
    private String model;

    @Column(name = "equipment_condition")
    private String equipmentCondition;

    @Column(name = "daily_rental_price", nullable = false)
    private BigDecimal dailyRentalPrice;

    @Column(name = "security_deposit", nullable = false)
    private BigDecimal securityDeposit;

    @Enumerated(EnumType.STRING)
    @Column(name = "availability_status", nullable = false)
    private AvailabilityStatus availabilityStatus;

    @Column(nullable = false)
    private String city = "Coimbatore";

    @Column(nullable = false)
    private String area;

    @Column(nullable = false)
    private boolean deleted = false;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "owner_id", nullable = false)
    private User owner;

    private Double latitude;
    private Double longitude;

    public Equipment() {}

    public Equipment(Long id, String title, String description, String category, String brand, String model,
                     String equipmentCondition, BigDecimal dailyRentalPrice, BigDecimal securityDeposit,
                     AvailabilityStatus availabilityStatus, String city, String area, boolean deleted, LocalDateTime createdAt,
                     LocalDateTime updatedAt, User owner) {
        this.id = id;
        this.title = title;
        this.description = description;
        this.category = category;
        this.brand = brand;
        this.model = model;
        this.equipmentCondition = equipmentCondition;
        this.dailyRentalPrice = dailyRentalPrice;
        this.securityDeposit = securityDeposit;
        this.availabilityStatus = availabilityStatus;
        this.city = city;
        this.area = area;
        this.deleted = deleted;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
        this.owner = owner;
    }

    public Equipment(Long id, String title, String description, String category, String brand, String model,
                     String equipmentCondition, BigDecimal dailyRentalPrice, BigDecimal securityDeposit,
                     AvailabilityStatus availabilityStatus, String city, String area, boolean deleted, LocalDateTime createdAt,
                     LocalDateTime updatedAt, User owner, Double latitude, Double longitude) {
        this(id, title, description, category, brand, model, equipmentCondition, dailyRentalPrice, securityDeposit,
                availabilityStatus, city, area, deleted, createdAt, updatedAt, owner);
        this.latitude = latitude;
        this.longitude = longitude;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getCategory() {
        return category;
    }

    public void setCategory(String category) {
        this.category = category;
    }

    public String getBrand() {
        return brand;
    }

    public void setBrand(String brand) {
        this.brand = brand;
    }

    public String getModel() {
        return model;
    }

    public void setModel(String model) {
        this.model = model;
    }

    public String getEquipmentCondition() {
        return equipmentCondition;
    }

    public void setEquipmentCondition(String equipmentCondition) {
        this.equipmentCondition = equipmentCondition;
    }

    public BigDecimal getDailyRentalPrice() {
        return dailyRentalPrice;
    }

    public void setDailyRentalPrice(BigDecimal dailyRentalPrice) {
        this.dailyRentalPrice = dailyRentalPrice;
    }

    public BigDecimal getSecurityDeposit() {
        return securityDeposit;
    }

    public void setSecurityDeposit(BigDecimal securityDeposit) {
        this.securityDeposit = securityDeposit;
    }

    public AvailabilityStatus getAvailabilityStatus() {
        return availabilityStatus;
    }

    public void setAvailabilityStatus(AvailabilityStatus availabilityStatus) {
        this.availabilityStatus = availabilityStatus;
    }

    public String getCity() {
        return city;
    }

    public void setCity(String city) {
        this.city = city;
    }

    public String getArea() {
        return area;
    }

    public void setArea(String area) {
        this.area = area;
    }

    public boolean isDeleted() {
        return deleted;
    }

    public void setDeleted(boolean deleted) {
        this.deleted = deleted;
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

    public User getOwner() {
        return owner;
    }

    public void setOwner(User owner) {
        this.owner = owner;
    }

    public Double getLatitude() {
        return latitude;
    }

    public void setLatitude(Double latitude) {
        this.latitude = latitude;
    }

    public Double getLongitude() {
        return longitude;
    }

    public void setLongitude(Double longitude) {
        this.longitude = longitude;
    }

    // Builder
    public static EquipmentBuilder builder() {
        return new EquipmentBuilder();
    }

    public static class EquipmentBuilder {
        private Long id;
        private String title;
        private String description;
        private String category;
        private String brand;
        private String model;
        private String equipmentCondition;
        private BigDecimal dailyRentalPrice;
        private BigDecimal securityDeposit;
        private AvailabilityStatus availabilityStatus;
        private String city = "Coimbatore";
        private String area;
        private boolean deleted = false;
        private LocalDateTime createdAt;
        private LocalDateTime updatedAt;
        private User owner;
        private Double latitude;
        private Double longitude;

        public EquipmentBuilder id(Long id) {
            this.id = id;
            return this;
        }

        public EquipmentBuilder title(String title) {
            this.title = title;
            return this;
        }

        public EquipmentBuilder description(String description) {
            this.description = description;
            return this;
        }

        public EquipmentBuilder category(String category) {
            this.category = category;
            return this;
        }

        public EquipmentBuilder brand(String brand) {
            this.brand = brand;
            return this;
        }

        public EquipmentBuilder model(String model) {
            this.model = model;
            return this;
        }

        public EquipmentBuilder equipmentCondition(String equipmentCondition) {
            this.equipmentCondition = equipmentCondition;
            return this;
        }

        public EquipmentBuilder dailyRentalPrice(BigDecimal dailyRentalPrice) {
            this.dailyRentalPrice = dailyRentalPrice;
            return this;
        }

        public EquipmentBuilder securityDeposit(BigDecimal securityDeposit) {
            this.securityDeposit = securityDeposit;
            return this;
        }

        public EquipmentBuilder availabilityStatus(AvailabilityStatus availabilityStatus) {
            this.availabilityStatus = availabilityStatus;
            return this;
        }

        public EquipmentBuilder city(String city) {
            this.city = city;
            return this;
        }

        public EquipmentBuilder area(String area) {
            this.area = area;
            return this;
        }

        public EquipmentBuilder deleted(boolean deleted) {
            this.deleted = deleted;
            return this;
        }

        public EquipmentBuilder createdAt(LocalDateTime createdAt) {
            this.createdAt = createdAt;
            return this;
        }

        public EquipmentBuilder updatedAt(LocalDateTime updatedAt) {
            this.updatedAt = updatedAt;
            return this;
        }

        public EquipmentBuilder owner(User owner) {
            this.owner = owner;
            return this;
        }

        public EquipmentBuilder latitude(Double latitude) {
            this.latitude = latitude;
            return this;
        }

        public EquipmentBuilder longitude(Double longitude) {
            this.longitude = longitude;
            return this;
        }

        public Equipment build() {
            return new Equipment(id, title, description, category, brand, model, equipmentCondition,
                    dailyRentalPrice, securityDeposit, availabilityStatus, city, area, deleted, createdAt, updatedAt, owner, latitude, longitude);
        }
    }
}
