package com.renttech.modules.equipment.service;

import com.renttech.exception.ImageUploadException;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.UUID;

@Service
public class LocalStorageService implements StorageService {

    private final Path rootLocation = Paths.get("uploads");

    @Override
    public String storeFile(MultipartFile file, String subDirectory) throws IOException {
        if (file.isEmpty()) {
            throw new IllegalArgumentException("Cannot store empty file");
        }

        Path targetDir;
        if (subDirectory.startsWith("secure/")) {
            targetDir = Paths.get("secure-uploads").resolve(subDirectory.substring(7));
        } else {
            targetDir = this.rootLocation.resolve(subDirectory);
        }

        if (!Files.exists(targetDir)) {
            Files.createDirectories(targetDir);
        }

        String originalFileName = file.getOriginalFilename();
        if (originalFileName == null) {
            originalFileName = "unnamed_image";
        }

        // Handle duplicate filenames by prefixing UUID to make it unique
        String uniqueFileName = UUID.randomUUID().toString() + "_" + originalFileName.replaceAll("\\s+", "_");
        Path destinationFile = targetDir.resolve(uniqueFileName);

        Files.copy(file.getInputStream(), destinationFile);
        return uniqueFileName;
    }

    @Override
    public void deleteFile(String filePath) throws IOException {
        Path file = Paths.get(filePath);
        Files.deleteIfExists(file);
    }
}
