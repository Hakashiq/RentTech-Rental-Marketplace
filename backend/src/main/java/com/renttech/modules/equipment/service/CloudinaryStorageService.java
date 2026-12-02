package com.renttech.modules.equipment.service;

import com.cloudinary.Cloudinary;
import com.cloudinary.utils.ObjectUtils;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnExpression;
import org.springframework.context.annotation.Primary;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.Map;
import java.util.UUID;

@Service
@Primary
@ConditionalOnExpression("!'${cloudinary.cloud-name:}'.isEmpty() && !'${cloudinary.api-key:}'.isEmpty() && !'${cloudinary.api-secret:}'.isEmpty()")
public class CloudinaryStorageService implements StorageService {

    private static final Logger logger = LoggerFactory.getLogger(CloudinaryStorageService.class);
    private final Cloudinary cloudinary;

    public CloudinaryStorageService(
            @Value("${cloudinary.cloud-name}") String cloudName,
            @Value("${cloudinary.api-key}") String apiKey,
            @Value("${cloudinary.api-secret}") String apiSecret) {
        
        logger.info("Initializing Cloudinary with Cloud Name: {}", cloudName);
        this.cloudinary = new Cloudinary(ObjectUtils.asMap(
                "cloud_name", cloudName,
                "api_key", apiKey,
                "api_secret", apiSecret,
                "secure", true
        ));
    }

    @Override
    public String storeFile(MultipartFile file, String subDirectory) throws IOException {
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Cannot store empty file");
        }

        String folder = "renttech";
        String accessType = "upload"; // default public type
        String publicId;

        // Determine destination folder and access controls based on subDirectory path
        if (subDirectory.contains("kyc") || subDirectory.startsWith("secure/")) {
            folder = "renttech/kyc";
            accessType = "authenticated"; // secure gating
            // Use secure UUID filenames for KYC files to prevent predictable enumeration
            String originalName = file.getOriginalFilename();
            String extension = "";
            if (originalName != null && originalName.contains(".")) {
                extension = originalName.substring(originalName.lastIndexOf("."));
            }
            publicId = UUID.randomUUID().toString();
        } else if (subDirectory.contains("equipment")) {
            folder = "renttech/equipment";
            // Retain descriptive filename parts for SEO but prefix with UUID for uniqueness
            String originalName = file.getOriginalFilename();
            String cleanName = originalName != null ? originalName.replaceAll("[^a-zA-Z0-9.-]", "_") : "equipment";
            if (cleanName.contains(".")) {
                cleanName = cleanName.substring(0, cleanName.lastIndexOf("."));
            }
            publicId = UUID.randomUUID().toString() + "_" + cleanName;
        } else if (subDirectory.contains("avatar")) {
            folder = "renttech/avatars";
            publicId = UUID.randomUUID().toString();
        } else {
            publicId = UUID.randomUUID().toString();
        }

        logger.info("Uploading file '{}' to Cloudinary folder '{}' with access level '{}'...", 
                file.getOriginalFilename(), folder, accessType);

        Map options = ObjectUtils.asMap(
                "folder", folder,
                "public_id", publicId,
                "type", accessType
        );

        Map uploadResult = cloudinary.uploader().upload(file.getBytes(), options);

        String secureUrl = (String) uploadResult.get("secure_url");
        String returnedPublicId = (String) uploadResult.get("public_id");

        logger.info("Successfully uploaded. Secure URL: {}, Public ID: {}", secureUrl, returnedPublicId);

        // Store both Secure URL and Public ID separated by a delimiter
        return secureUrl + ";" + returnedPublicId;
    }

    @Override
    public String storeFile(java.io.File file, String subDirectory) throws IOException {
        if (file == null || !file.exists()) {
            throw new IllegalArgumentException("Cannot store null or non-existent file");
        }

        String folder = "renttech";
        String accessType = "upload";
        String publicId;

        if (subDirectory.contains("kyc") || subDirectory.startsWith("secure/")) {
            folder = "renttech/kyc";
            accessType = "authenticated";
            publicId = UUID.randomUUID().toString();
        } else if (subDirectory.contains("equipment")) {
            folder = "renttech/equipment";
            String originalName = file.getName();
            String cleanName = originalName.replaceAll("[^a-zA-Z0-9.-]", "_");
            if (cleanName.contains(".")) {
                cleanName = cleanName.substring(0, cleanName.lastIndexOf("."));
            }
            publicId = UUID.randomUUID().toString() + "_" + cleanName;
        } else if (subDirectory.contains("avatar")) {
            folder = "renttech/avatars";
            publicId = UUID.randomUUID().toString();
        } else {
            publicId = UUID.randomUUID().toString();
        }

        logger.info("Uploading local File '{}' to Cloudinary folder '{}' with access level '{}'...", 
                file.getName(), folder, accessType);

        Map options = ObjectUtils.asMap(
                "folder", folder,
                "public_id", publicId,
                "type", accessType
        );

        Map uploadResult = cloudinary.uploader().upload(file, options);

        String secureUrl = (String) uploadResult.get("secure_url");
        String returnedPublicId = (String) uploadResult.get("public_id");

        logger.info("Successfully uploaded local File. Secure URL: {}, Public ID: {}", secureUrl, returnedPublicId);

        return secureUrl + ";" + returnedPublicId;
    }

    @Override
    public void deleteFile(String filePath) throws IOException {
        if (filePath == null || filePath.trim().isEmpty()) {
            return;
        }

        String publicId = filePath;
        String accessType = "upload";

        if (filePath.contains(";")) {
            String[] parts = filePath.split(";");
            publicId = parts[1];
        }

        // Determine if this is an authenticated KYC document
        if (publicId.contains("kyc")) {
            accessType = "authenticated";
        }

        logger.info("Destroying file on Cloudinary. Public ID: {}, Access Type: {}", publicId, accessType);

        Map options = ObjectUtils.asMap(
                "invalidate", true,
                "type", accessType
        );

        Map result = cloudinary.uploader().destroy(publicId, options);
        logger.info("Cloudinary destroy response for public ID '{}': {}", publicId, result);
    }

    public String generateSignedUrl(String publicId) {
        String signedUrl = cloudinary.url().type("authenticated").signed(true).generate(publicId);
        logger.info("Generated signed Cloudinary URL for public ID: {}", publicId);
        return signedUrl;
    }

    public org.springframework.core.io.Resource downloadSecureResource(String publicId) throws IOException {
        String signedUrl = generateSignedUrl(publicId);
        java.net.URL url = new java.net.URL(signedUrl);
        java.net.HttpURLConnection conn = (java.net.HttpURLConnection) url.openConnection();
        conn.setRequestMethod("GET");
        return new org.springframework.core.io.InputStreamResource(conn.getInputStream());
    }
}
