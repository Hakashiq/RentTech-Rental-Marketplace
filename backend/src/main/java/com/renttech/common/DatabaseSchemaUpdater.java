package com.renttech.common;

import org.springframework.boot.CommandLineRunner;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

@Component
public class DatabaseSchemaUpdater implements CommandLineRunner {

    private final JdbcTemplate jdbcTemplate;

    public DatabaseSchemaUpdater(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    @Override
    public void run(String... args) throws Exception {
        try {
            System.out.println("Checking and updating database ENUM column definitions...");
            
            // Alter bookings status column to support PAYMENT_PENDING and CONFIRMED
            jdbcTemplate.execute("ALTER TABLE bookings MODIFY COLUMN booking_status " +
                    "ENUM('PENDING','ACCEPTED','PAYMENT_PENDING','CONFIRMED','COMPLETED','CANCELLED','REJECTED') NOT NULL");
            
            System.out.println("Database ENUM column definitions updated successfully!");
        } catch (Exception e) {
            System.err.println("Failed to alter bookings status enum column: " + e.getMessage());
            // In case table or database does not exist yet during initial boot, ignore and Hibernate will create it.
        }
    }
}
