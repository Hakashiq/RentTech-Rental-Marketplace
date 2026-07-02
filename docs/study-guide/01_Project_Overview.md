# Project Overview

## 1. Introduction
RentTech is a peer-to-peer (P2P) technology rental marketplace. It connects owners looking to monetize idle gear with renters wanting short-term access.

## 2. Why do we need it?
Everyday creators need expensive cinema cameras, laptops, and drones but cannot afford them. RentTech solves this by providing secure listings, manual KYC verification, date-overlap validation, and mock payments.

## 3. Where is it located?
Main codebase located in D:/Antigravity/renttech/. Core backend resides in backend/ and frontend in frontend/.

## 4. Code Flow
User registers -> User uploads government ID (KYC) -> Admin approves KYC -> User lists camera -> Other verified user books camera -> User pays -> Gear handed over -> Gear returned -> Refund completed.

## 5. Class-by-Class Explanation
RentTechApplication: Entrypoint to backend.
App.jsx: Entrypoint to frontend React UI.
LocalStorageService: Handles file uploads.

## 6. Method-by-Method Explanation
main(): Starts the Spring Boot context.
App(): Renders the core router paths.

## 7. Database Interaction
Interacts with all tables (users, equipments, bookings, payments, reviews, notifications).

## 8. Request Example
Request: GET /users/me
Response: { success: true, data: { id: 1, email: 'user@gmail.com', role: 'ROLE_USER' } }

## 9. Internal Execution
Spring Boot starts Tomcat server on port 8080. React loads on port 5173. Axios communicates over HTTP requests.

## 10. Common Bugs
Missing environment variables on startup. Inconsistent database credentials. Debug by verifying application-dev.yml.

## 11. Interview Questions
Q1: What is the core business problem RentTech solves?
Answer: It resolves the high cost of technology equipment ownership by creating a secure peer-to-peer sharing economy.

## 12. Summary
Key Takeaways: RentTech uses a full-stack Java/React architecture to solve trust, scheduling, and billing in P2P tech rentals.
