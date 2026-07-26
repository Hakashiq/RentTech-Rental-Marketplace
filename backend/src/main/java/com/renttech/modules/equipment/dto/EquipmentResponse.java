package com.renttech.modules.equipment.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public class EquipmentResponse {
    private Long id;
    private String title;
    private String description;
    private String category;
    private String brand;
    private String model;
    private String equipmentCondition;
    private BigDecimal dailyRentalPrice;
    private BigDecimal securityDeposit;
    private String availabilityStatus;
    private String city;
    private String area;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private Long ownerId;
    private String ownerName;
    private String ownerEmail;
    private double ownerAverageRating;
    private int ownerTotalReviews;
    private Double latitude;
    private Double longitude;
    private Double distance;
    private List<String> imageUrls;

    public EquipmentResponse() {}

    public EquipmentResponse(Long id, String title, String description, String category, String brand, String model,
                             String equipmentCondition, BigDecimal dailyRentalPrice, BigDecimal securityDeposit,
                             String availabilityStatus, String city, String area, LocalDateTime createdAt,
                             LocalDateTime updatedAt, Long ownerId, String ownerName, String ownerEmail,
                             double ownerAverageRating, int ownerTotalReviews) {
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
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
        this.ownerId = ownerId;
        this.ownerName = ownerName;
        this.ownerEmail = ownerEmail;
        this.ownerAverageRating = ownerAverageRating;
        this.ownerTotalReviews = ownerTotalReviews;
    }

    public EquipmentResponse(Long id, String title, String description, String category, String brand, String model,
                             String equipmentCondition, BigDecimal dailyRentalPrice, BigDecimal securityDeposit,
                             String availabilityStatus, String city, String area, LocalDateTime createdAt,
                             LocalDateTime updatedAt, Long ownerId, String ownerName, String ownerEmail,
                             double ownerAverageRating, int ownerTotalReviews, Double latitude, Double longitude, Double distance) {
        this(id, title, description, category, brand, model, equipmentCondition, dailyRentalPrice, securityDeposit,
                availabilityStatus, city, area, createdAt, updatedAt, ownerId, ownerName, ownerEmail, ownerAverageRating, ownerTotalReviews);
        this.latitude = latitude;
        this.longitude = longitude;
        this.distance = distance;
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

    public String getAvailabilityStatus() {
        return availabilityStatus;
    }

    public void setAvailabilityStatus(String availabilityStatus) {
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

    public Long getOwnerId() {
        return ownerId;
    }

    public void setOwnerId(Long ownerId) {
        this.ownerId = ownerId;
    }

    public String getOwnerName() {
        return ownerName;
    }

    public void setOwnerName(String ownerName) {
        this.ownerName = ownerName;
    }

    public String getOwnerEmail() {
        return ownerEmail;
    }

    public void setOwnerEmail(String ownerEmail) {
        this.ownerEmail = ownerEmail;
    }

    public double getOwnerAverageRating() {
        return ownerAverageRating;
    }

    public void setOwnerAverageRating(double ownerAverageRating) {
        this.ownerAverageRating = ownerAverageRating;
    }

    public int getOwnerTotalReviews() {
        return ownerTotalReviews;
    }

    public void setOwnerTotalReviews(int ownerTotalReviews) {
        this.ownerTotalReviews = ownerTotalReviews;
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

    public Double getDistance() {
        return distance;
    }

    public void setDistance(Double distance) {
        this.distance = distance;
    }

    public List<String> getImageUrls() {
        return imageUrls;
    }

    public void setImageUrls(List<String> imageUrls) {
        this.imageUrls = imageUrls;
    }

    // Builder
    public static EquipmentResponseBuilder builder() {
        return new EquipmentResponseBuilder();
    }

    public static class EquipmentResponseBuilder {
        private Long id;
        private String title;
        private String description;
        private String category;
        private String brand;
        private String model;
        private String equipmentCondition;
        private BigDecimal dailyRentalPrice;
        private BigDecimal securityDeposit;
        private String availabilityStatus;
        private String city;
        private String area;
        private LocalDateTime createdAt;
        private LocalDateTime updatedAt;
        private Long ownerId;
        private String ownerName;
        private String ownerEmail;
        private double ownerAverageRating;
        private int ownerTotalReviews;
        private Double latitude;
        private Double longitude;
        private Double distance;
        private List<String> imageUrls;

        public EquipmentResponseBuilder id(Long id) {
            this.id = id;
            return this;
        }

        public EquipmentResponseBuilder title(String title) {
            this.title = title;
            return this;
        }

        public EquipmentResponseBuilder description(String description) {
            this.description = description;
            return this;
        }

        public EquipmentResponseBuilder category(String category) {
            this.category = category;
            return this;
        }

        public EquipmentResponseBuilder brand(String brand) {
            this.brand = brand;
            return this;
        }

        public EquipmentResponseBuilder model(String model) {
            this.model = model;
            return this;
        }

        public EquipmentResponseBuilder equipmentCondition(String equipmentCondition) {
            this.equipmentCondition = equipmentCondition;
            return this;
        }

        public EquipmentResponseBuilder dailyRentalPrice(BigDecimal dailyRentalPrice) {
            this.dailyRentalPrice = dailyRentalPrice;
            return this;
        }

        public EquipmentResponseBuilder securityDeposit(BigDecimal securityDeposit) {
            this.securityDeposit = securityDeposit;
            return this;
        }

        public EquipmentResponseBuilder availabilityStatus(String availabilityStatus) {
            this.availabilityStatus = availabilityStatus;
            return this;
        }

        public EquipmentResponseBuilder city(String city) {
            this.city = city;
            return this;
        }

        public EquipmentResponseBuilder area(String area) {
            this.area = area;
            return this;
        }

        public EquipmentResponseBuilder createdAt(LocalDateTime createdAt) {
            this.createdAt = createdAt;
            return this;
        }

        public EquipmentResponseBuilder updatedAt(LocalDateTime updatedAt) {
            this.updatedAt = updatedAt;
            return this;
        }

        public EquipmentResponseBuilder ownerId(Long ownerId) {
            this.ownerId = ownerId;
            return this;
        }

        public EquipmentResponseBuilder ownerName(String ownerName) {
            this.ownerName = ownerName;
            return this;
        }

        public EquipmentResponseBuilder ownerEmail(String ownerEmail) {
            this.ownerEmail = ownerEmail;
            return this;
        }

        public EquipmentResponseBuilder ownerAverageRating(double ownerAverageRating) {
            this.ownerAverageRating = ownerAverageRating;
            return this;
        }

        public EquipmentResponseBuilder ownerTotalReviews(int ownerTotalReviews) {
            this.ownerTotalReviews = ownerTotalReviews;
            return this;
        }

        public EquipmentResponseBuilder latitude(Double latitude) {
            this.latitude = latitude;
            return this;
        }

        public EquipmentResponseBuilder longitude(Double longitude) {
            this.longitude = longitude;
            return this;
        }

        public EquipmentResponseBuilder distance(Double distance) {
            this.distance = distance;
            return this;
        }

        public EquipmentResponseBuilder imageUrls(List<String> imageUrls) {
            this.imageUrls = imageUrls;
            return this;
        }

        public EquipmentResponse build() {
            EquipmentResponse response = new EquipmentResponse(id, title, description, category, brand, model, equipmentCondition,
                    dailyRentalPrice, securityDeposit, availabilityStatus, city, area, createdAt, updatedAt,
                    ownerId, ownerName, ownerEmail, ownerAverageRating, ownerTotalReviews, latitude, longitude, distance);
            response.setImageUrls(imageUrls);
            return response;
        }
    }
}
