package com.renttech.modules.equipment.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;

public class EquipmentRequest {

    @NotBlank(message = "Title is required")
    private String title;

    @NotBlank(message = "Description is required")
    private String description;

    @NotBlank(message = "Category is required")
    private String category;

    private String brand;
    private String model;
    private String equipmentCondition;

    @NotNull(message = "Daily rental price is required")
    @DecimalMin(value = "0.0", message = "Daily rental price must be zero or positive")
    private BigDecimal dailyRentalPrice;

    @NotNull(message = "Security deposit is required")
    @DecimalMin(value = "0.0", message = "Security deposit must be zero or positive")
    private BigDecimal securityDeposit;

    private String availabilityStatus; // Map string representation to enum in mapper

    @NotBlank(message = "City is required")
    private String city = "Coimbatore";

    @NotBlank(message = "Area is required")
    private String area;

    private Double latitude;
    private Double longitude;

    public EquipmentRequest() {}

    public EquipmentRequest(String title, String description, String category, String brand, String model,
                            String equipmentCondition, BigDecimal dailyRentalPrice, BigDecimal securityDeposit,
                            String availabilityStatus, String city, String area) {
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
    }

    public EquipmentRequest(String title, String description, String category, String brand, String model,
                            String equipmentCondition, BigDecimal dailyRentalPrice, BigDecimal securityDeposit,
                            String availabilityStatus, String city, String area, Double latitude, Double longitude) {
        this(title, description, category, brand, model, equipmentCondition, dailyRentalPrice, securityDeposit,
                availabilityStatus, city, area);
        this.latitude = latitude;
        this.longitude = longitude;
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
}
