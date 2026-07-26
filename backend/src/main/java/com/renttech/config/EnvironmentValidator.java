package com.renttech.config;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.env.Environment;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

@Component
public class EnvironmentValidator implements CommandLineRunner {

    private static final Logger logger = LoggerFactory.getLogger(EnvironmentValidator.class);
    private final Environment environment;

    public EnvironmentValidator(Environment environment) {
        this.environment = environment;
    }

    @Override
    public void run(String... args) throws Exception {
        String[] activeProfiles = environment.getActiveProfiles();
        logger.info("Application starting up. Active profiles: {}", Arrays.toString(activeProfiles));

        // Only enforce strict validation if the active profile is "prod"
        boolean isProduction = Arrays.asList(activeProfiles).contains("prod");
        if (!isProduction) {
            logger.info("Development environment detected. Skipping strict production environment variable validation.");
            return;
        }

        logger.info("Production environment ('prod') detected. Validating required environment variables...");

        List<String> requiredVariables = Arrays.asList(
                "SPRING_DATASOURCE_URL",
                "SPRING_DATASOURCE_USERNAME",
                "SPRING_DATASOURCE_PASSWORD",
                "JWT_SECRET",
                "CLOUDINARY_CLOUD_NAME",
                "CLOUDINARY_API_KEY",
                "CLOUDINARY_API_SECRET",
                "FRONTEND_URL",
                "SPRING_MAIL_HOST",
                "SPRING_MAIL_USERNAME",
                "SPRING_MAIL_PASSWORD"
        );

        List<String> missingVariables = new ArrayList<>();
        for (String varName : requiredVariables) {
            String value = System.getenv(varName);
            if (value == null || value.trim().isEmpty()) {
                missingVariables.add(varName);
            }
        }

        if (!missingVariables.isEmpty()) {
            logger.error("=================================================================================");
            logger.error(" CRITICAL FAILURE: MISSING REQUIRED ENVIRONMENT VARIABLES FOR PRODUCTION DEPLOYMENT");
            logger.error("=================================================================================");
            for (String missing : missingVariables) {
                logger.error(" -> Missing: {}", missing);
            }
            logger.error("Please configure these variables in your environment (e.g. Render config vars) before restarting.");
            logger.error("Aborting startup process to prevent unstable application state.");
            logger.error("=================================================================================");
            System.exit(1);
        }

        logger.info("All required production environment variables are present and successfully validated.");
    }
}
