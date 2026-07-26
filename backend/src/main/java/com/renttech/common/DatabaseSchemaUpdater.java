package com.renttech.common;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

@Component
public class DatabaseSchemaUpdater implements CommandLineRunner {

    private static final Logger logger = LoggerFactory.getLogger(DatabaseSchemaUpdater.class);
    private final JdbcTemplate jdbcTemplate;

    public DatabaseSchemaUpdater(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    @Override
    public void run(String... args) throws Exception {
        try {
            logger.info("Checking and updating database ENUM column definitions...");
            
            // Alter bookings status column to support PAYMENT_PENDING and CONFIRMED
            jdbcTemplate.execute("ALTER TABLE bookings MODIFY COLUMN booking_status " +
                    "ENUM('PENDING','ACCEPTED','PAYMENT_PENDING','CONFIRMED','COMPLETED','CANCELLED','REJECTED') NOT NULL");
            
            // Alter notifications type column to support CHAT_MESSAGE, WELCOME, etc.
            jdbcTemplate.execute("ALTER TABLE notifications MODIFY COLUMN notification_type " +
                    "ENUM('BOOKING_CREATED','BOOKING_ACCEPTED','BOOKING_REJECTED','BOOKING_CANCELLED','KYC_APPROVED','KYC_REJECTED','REVIEW_RECEIVED','SYSTEM','CHAT_MESSAGE','WELCOME','PAYMENT_SUCCESS','DEPOSIT_REFUNDED','USER_SUSPENDED','KYC_SUBMITTED','HIGH_RISK_USER','FAILED_PAYMENTS','INVESTIGATION_ALERT','CRITICAL_ERROR') NOT NULL");
            
            // Add Cloudinary public ID columns to kyc_verifications
            try {
                jdbcTemplate.execute("ALTER TABLE kyc_verifications ADD COLUMN document_front_public_id VARCHAR(255)");
            } catch (Exception ignored) {}
            try {
                jdbcTemplate.execute("ALTER TABLE kyc_verifications ADD COLUMN document_back_public_id VARCHAR(255)");
            } catch (Exception ignored) {}
            try {
                jdbcTemplate.execute("ALTER TABLE kyc_verifications ADD COLUMN selfie_public_id VARCHAR(255)");
            } catch (Exception ignored) {}

            // Create email_logs table
            jdbcTemplate.execute("CREATE TABLE IF NOT EXISTS email_logs (" +
                    "id BIGINT AUTO_INCREMENT PRIMARY KEY," +
                    "recipient VARCHAR(255) NOT NULL," +
                    "subject VARCHAR(255) NOT NULL," +
                    "body LONGTEXT NOT NULL," +
                    "delivery_status VARCHAR(50) NOT NULL," +
                    "sent_time TIMESTAMP NOT NULL," +
                    "error_message VARCHAR(500)," +
                    "INDEX (recipient)," +
                    "INDEX (delivery_status)" +
                    ")");

            logger.info("Database ENUM column definitions and email_logs table updated successfully!");
        } catch (Exception e) {
            logger.error("Failed to alter database ENUM columns or create email_logs table: {}", e.getMessage());
            // In case table or database does not exist yet during initial boot, ignore and Hibernate will create it.
        }
    }
}
