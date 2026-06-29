package com.renttech.modules.equipment.dto;

import java.time.LocalDateTime;

public class EquipmentImageResponse {
    private Long id;
    private Long equipmentId;
    private String fileName;
    private String originalFileName;
    private String contentType;
    private Long fileSize;
    private String imageUrl;
    private LocalDateTime uploadedAt;

    public EquipmentImageResponse() {}

    public EquipmentImageResponse(Long id, Long equipmentId, String fileName, String originalFileName, String contentType,
                                  Long fileSize, String imageUrl, LocalDateTime uploadedAt) {
        this.id = id;
        this.equipmentId = equipmentId;
        this.fileName = fileName;
        this.originalFileName = originalFileName;
        this.contentType = contentType;
        this.fileSize = fileSize;
        this.imageUrl = imageUrl;
        this.uploadedAt = uploadedAt;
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

    public String getFileName() {
        return fileName;
    }

    public void setFileName(String fileName) {
        this.fileName = fileName;
    }

    public String getOriginalFileName() {
        return originalFileName;
    }

    public void setOriginalFileName(String originalFileName) {
        this.originalFileName = originalFileName;
    }

    public String getContentType() {
        return contentType;
    }

    public void setContentType(String contentType) {
        this.contentType = contentType;
    }

    public Long getFileSize() {
        return fileSize;
    }

    public void setFileSize(Long fileSize) {
        this.fileSize = fileSize;
    }

    public String getImageUrl() {
        return imageUrl;
    }

    public void setImageUrl(String imageUrl) {
        this.imageUrl = imageUrl;
    }

    public LocalDateTime getUploadedAt() {
        return uploadedAt;
    }

    public void setUploadedAt(LocalDateTime uploadedAt) {
        this.uploadedAt = uploadedAt;
    }

    // Builder
    public static EquipmentImageResponseBuilder builder() {
        return new EquipmentImageResponseBuilder();
    }

    public static class EquipmentImageResponseBuilder {
        private Long id;
        private Long equipmentId;
        private String fileName;
        private String originalFileName;
        private String contentType;
        private Long fileSize;
        private String imageUrl;
        private LocalDateTime uploadedAt;

        public EquipmentImageResponseBuilder id(Long id) {
            this.id = id;
            return this;
        }

        public EquipmentImageResponseBuilder equipmentId(Long equipmentId) {
            this.equipmentId = equipmentId;
            return this;
        }

        public EquipmentImageResponseBuilder fileName(String fileName) {
            this.fileName = fileName;
            return this;
        }

        public EquipmentImageResponseBuilder originalFileName(String originalFileName) {
            this.originalFileName = originalFileName;
            return this;
        }

        public EquipmentImageResponseBuilder contentType(String contentType) {
            this.contentType = contentType;
            return this;
        }

        public EquipmentImageResponseBuilder fileSize(Long fileSize) {
            this.fileSize = fileSize;
            return this;
        }

        public EquipmentImageResponseBuilder imageUrl(String imageUrl) {
            this.imageUrl = imageUrl;
            return this;
        }

        public EquipmentImageResponseBuilder uploadedAt(LocalDateTime uploadedAt) {
            this.uploadedAt = uploadedAt;
            return this;
        }

        public EquipmentImageResponse build() {
            return new EquipmentImageResponse(id, equipmentId, fileName, originalFileName, contentType, fileSize, imageUrl, uploadedAt);
        }
    }
}
