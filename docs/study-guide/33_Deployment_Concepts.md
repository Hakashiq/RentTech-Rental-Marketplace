# Deployment Concepts & Profiles

## 1. Introduction
This guide details backend build processes, application profiles (dev vs prod), and deployment preparations.

## 2. Why do we need it?
Analogy: Shipping a manufactured product. During design, engineers test parts individually (dev profile). For final distribution, the product is packaged, boxed, and shipped to retail stores (prod profile).

## 3. Where is it located?
backend/src/main/resources/application.yml
backend/src/main/resources/application-dev.yml

## 4. Code Flow
Build command (mvn clean package) -> test runs -> jar output -> Run jar (java -jar app.jar --spring.profiles.active=prod) -> binds Production port.

## 5. Class-by-Class Explanation
N/A - This document focuses on configuration profiles and packaging architectures.

## 6. Method-by-Method Explanation
N/A - Focuses on build tools, JAR compilation, and dev vs prod database connection configurations.

## 7. Database Interaction
Dev profiles use programmatical schema updates, while Prod profiles use static migrations to prevent data loss.

## 8. Request Example
Running: java -jar target/renttech-1.0.jar --spring.profiles.active=prod

## 9. Internal Execution
Spring Boot reads application.yml, overlays values from the active profile (e.g. application-prod.yml), and establishes database connections.

## 10. Common Bugs
Leaving test database credentials in production environments. Solution: Keep credentials secure inside environment variables.

## 11. Interview Questions
Q1: What are Spring Profiles?
Answer: Configuration separation rules that customize bean properties for different environments (like dev, staging, or prod).
Q2: How do you build a Spring Boot app for production?
Answer: Run 'mvn clean package' to compile the application and dependencies into a single executable JAR file.

## 12. Summary
Key Takeaways: Maven builds package applications into executable JAR files, using Spring Profiles to separate dev and prod environments.
