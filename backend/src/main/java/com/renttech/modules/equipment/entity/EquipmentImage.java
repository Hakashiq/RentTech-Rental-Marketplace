package com.renttech.modules.equipment.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "equipment_images")
public class EquipmentImage {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "equipment_id", nullable = false)
    private Equipment equipment;

    @Column(name = "file_name", nullable = false)
    private String fileName;

    @Column(name = "original_file_name", nullable = false)
    private String originalFileName;

    @Column(name = "content_type", nullable = false)
    private String contentType;

    @Column(name = "file_path", nullable = false)
    private String filePath;

    @Column(name = "file_size", nullable = false)
    private Long fileSize;

    @Column(name = "uploaded_at", nullable = false)
    private LocalDateTime uploadedAt = LocalDateTime.now();

    public EquipmentImage() {}

    public EquipmentImage(Long id, Equipment equipment, String fileName, String originalFileName, String contentType,
                          String filePath, Long fileSize, LocalDateTime uploadedAt) {
        this.id = id;
        this.equipment = equipment;
        this.fileName = fileName;
        this.originalFileName = originalFileName;
        this.contentType = contentType;
        this.filePath = filePath;
        this.fileSize = fileSize;
        this.uploadedAt = uploadedAt;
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

    public String getFilePath() {
        return filePath;
    }

    public void setFilePath(String filePath) {
        this.filePath = filePath;
    }

    public Long getFileSize() {
        return fileSize;
    }

    public void setFileSize(Long fileSize) {
        this.fileSize = fileSize;
    }

    public LocalDateTime getUploadedAt() {
        return uploadedAt;
    }

    public void setUploadedAt(LocalDateTime uploadedAt) {
        this.uploadedAt = uploadedAt;
    }

    // Builder
    public static EquipmentImageBuilder builder() {
        return new EquipmentImageBuilder();
    }

    public static class EquipmentImageBuilder {
        private Long id;
        private Equipment equipment;
        private String fileName;
        private String originalFileName;
        private String contentType;
        private String filePath;
        private Long fileSize;
        private LocalDateTime uploadedAt = LocalDateTime.now();

        public EquipmentImageBuilder id(Long id) {
            this.id = id;
            return this;
        }

        public EquipmentImageBuilder equipment(Equipment equipment) {
            this.equipment = equipment;
            return this;
        }

        public EquipmentImageBuilder fileName(String fileName) {
            this.fileName = fileName;
            return this;
        }

        public EquipmentImageBuilder originalFileName(String originalFileName) {
            this.originalFileName = originalFileName;
            return this;
        }

        public EquipmentImageBuilder contentType(String contentType) {
            this.contentType = contentType;
            return this;
        }

        public EquipmentImageBuilder filePath(String filePath) {
            this.filePath = filePath;
            return this;
        }

        public EquipmentImageBuilder fileSize(Long fileSize) {
            this.fileSize = fileSize;
            return this;
        }

        public EquipmentImageBuilder uploadedAt(LocalDateTime uploadedAt) {
            this.uploadedAt = uploadedAt;
            return this;
        }

        public EquipmentImage build() {
            return new EquipmentImage(id, equipment, fileName, originalFileName, contentType, filePath, fileSize, uploadedAt);
        }
    }
}
