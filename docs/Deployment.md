# Deployment Guidelines — RentTech

This document outlines initial considerations for releasing and deploying the integrated RentTech platform for portfolio presentation.

---

## 1. Operating Environment
*   **Application Model**: Web-based database-backed monolith application.
*   **Target Devices**:
    -   *Desktop Web*: Chrome, Firefox, Safari, Edge (latest versions).
    -   *Mobile Web*: Chrome for Android, Safari for iOS.
*   **Connectivity**: Designed to function under low-bandwidth networks (3G/4G) by serving compressed static assets and paginated APIs.

---

## 2. Release Building (Local Verification)
Before hosting the application, run these build verifications locally:

### 2.1 Backend Build (Spring Boot)
Ensure Java 17 and Maven are configured:
```bash
cd backend
mvn clean package
```
Verify that `target/renttech-0.0.1-SNAPSHOT.jar` compiles without errors and all unit tests pass.

### 2.2 Frontend Build (React)
Ensure Node.js and npm are configured:
```bash
cd frontend
npm install
npm run build
```
Verify that the `dist/` production assets bundle compiles successfully.

---

## 3. Recommended Hosting Stack (Stage 1)
To keep costs at zero, the following free-tier hosting configurations are recommended:
-   **Database**: Local MySQL for local demo, or free-tier cloud database (e.g. Supabase MySQL/Postgres wrapper or a free RDS instance).
-   **Backend API**: Render, Railway, or Fly.io (free/hobby tiers for hosting Spring Boot jar).
-   **Frontend Client**: Vercel, Netlify, or GitHub Pages (free hosting for React static assets).
