package com.renttech.modules.equipment.service;

import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.UUID;

@Service
public class LocalStorageService implements StorageService {

    private final Path rootLocation = resolveBaseDir("uploads");
    private final Path secureLocation = resolveBaseDir("secure-storage");

    private static Path resolveBaseDir(String dirName) {
        Path direct = Paths.get(dirName);
        Path backendNested = Paths.get("backend", dirName);
        if (!Files.exists(direct) && Files.exists(Paths.get("backend"))) {
            return backendNested;
        }
        return direct;
    }

    @Override
    public String storeFile(MultipartFile file, String subDirectory) throws IOException {
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Cannot store empty file");
        }

        String normalizedSubDir = subDirectory.replace("\\", "/");
        while (normalizedSubDir.endsWith("/")) {
            normalizedSubDir = normalizedSubDir.substring(0, normalizedSubDir.length() - 1);
        }

        String originalFileName = file.getOriginalFilename();
        if (originalFileName == null || originalFileName.isBlank()) {
            originalFileName = "unnamed_file";
        }

        if (normalizedSubDir.startsWith("secure/")) {
            // e.g. secure/kyc/1 -> store under secure-storage/kyc/1
            String secureSubPath = normalizedSubDir.substring(7);
            Path targetDir = this.secureLocation.resolve(secureSubPath);
            if (!Files.exists(targetDir)) {
                Files.createDirectories(targetDir);
            }

            String extension = "";
            int dotIdx = originalFileName.lastIndexOf('.');
            if (dotIdx >= 0) {
                extension = originalFileName.substring(dotIdx);
            }
            String uniqueFileName = UUID.randomUUID().toString() + extension;
            Path destinationFile = targetDir.resolve(uniqueFileName);
            Files.copy(file.getInputStream(), destinationFile, StandardCopyOption.REPLACE_EXISTING);

            // publicId relative to secure-storage/kyc/ when under secure/kyc/...
            String publicId = secureSubPath.startsWith("kyc/")
                    ? secureSubPath.substring(4) + "/" + uniqueFileName
                    : secureSubPath + "/" + uniqueFileName;
            return destinationFile.toString().replace("\\", "/") + ";" + publicId;
        } else {
            Path targetDir = this.rootLocation.resolve(normalizedSubDir);
            if (!Files.exists(targetDir)) {
                Files.createDirectories(targetDir);
            }

            String cleanName = originalFileName.replaceAll("[^a-zA-Z0-9.-]", "_");
            String uniqueFileName = UUID.randomUUID().toString() + "_" + cleanName;
            Path destinationFile = targetDir.resolve(uniqueFileName);
            Files.copy(file.getInputStream(), destinationFile, StandardCopyOption.REPLACE_EXISTING);

            String publicUrl = "/uploads/" + normalizedSubDir + "/" + uniqueFileName;
            String publicId = normalizedSubDir + "/" + uniqueFileName;
            return publicUrl + ";" + publicId;
        }
    }

    @Override
    public String storeFile(java.io.File file, String subDirectory) throws IOException {
        if (file == null || !file.exists()) {
            throw new IllegalArgumentException("Cannot store empty file");
        }
        String normalizedSubDir = subDirectory.replace("\\", "/");
        while (normalizedSubDir.endsWith("/")) {
            normalizedSubDir = normalizedSubDir.substring(0, normalizedSubDir.length() - 1);
        }

        String cleanName = file.getName().replaceAll("[^a-zA-Z0-9.-]", "_");
        String uniqueFileName = UUID.randomUUID().toString() + "_" + cleanName;
        Path targetDir = rootLocation.resolve(normalizedSubDir);
        if (!Files.exists(targetDir)) {
            Files.createDirectories(targetDir);
        }
        Path destinationFile = targetDir.resolve(uniqueFileName);
        Files.copy(file.toPath(), destinationFile, StandardCopyOption.REPLACE_EXISTING);

        String publicUrl = "/uploads/" + normalizedSubDir + "/" + uniqueFileName;
        String publicId = normalizedSubDir + "/" + uniqueFileName;
        return publicUrl + ";" + publicId;
    }

    @Override
    public void deleteFile(String filePath) throws IOException {
        if (filePath == null || filePath.trim().isEmpty()) {
            return;
        }
        String rawPath = filePath;
        String publicId = null;
        if (filePath.contains(";")) {
            String[] parts = filePath.split(";", 2);
            rawPath = parts[0];
            publicId = parts.length > 1 ? parts[1] : null;
        }

        if (rawPath.startsWith("/uploads/")) {
            Path p = rootLocation.resolve(rawPath.substring("/uploads/".length()));
            Files.deleteIfExists(p);
            return;
        }
        if (publicId != null && !publicId.isBlank()) {
            Files.deleteIfExists(secureLocation.resolve("kyc").resolve(publicId));
            Files.deleteIfExists(rootLocation.resolve(publicId));
        }
        Files.deleteIfExists(Paths.get(rawPath));
    }
}
