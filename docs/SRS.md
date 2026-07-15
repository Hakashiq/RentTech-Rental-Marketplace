# Software Requirements Specification (SRS) — RentTech

---

## 1. Introduction & Scope
This document specifies the software requirements for **RentTech** (Stage 1 — Placement Edition). The platform is a web-based, peer-to-peer technology rental matching engine localized to Coimbatore, Tamil Nadu, India. It provides secure profiles, manual identity verification (KYC), item catalogs, proximity searching, booking calendars, handoff checklists, mock payments, double-blind reviews, and administrator dashboard review panels.

---

## 2. User Classes & Marketplace Privileges
*   **Guest**: An anonymous viewer who can browse the landing page, explore the catalog, search and filter listings, view equipment details, and read ratings and reviews. They have no transaction privileges and are redirected to log in upon performing gated actions.
*   **Registered User**: A registered user who can manage their profile settings and browse the catalog. If their KYC verification is not approved, they are blocked from creating listings, starting chat negotiations, booking gear, or paying.
*   **Verified Owner/Renter**: A registered user with approved KYC status. They can create equipment listings, start negotiations, book items, and perform mock payments.
*   **Administrator**: A platform moderator who reviews KYC documents, monitors security audits, manages suspended accounts, and handles deposit refunds.

---

## 3. Functional Requirements (by Module)

### 3.1 Authentication & Authorization
-   Users must register via email and password.
-   Users must verify their email and phone.
-   Authentication must utilize stateless JWT tokens.
-   Spring Security must intercept and gate write-requests, enforcing RBAC (only `role:VERIFIED_USER` can list or rent).

### 3.2 User Management
-   Users must be able to view and edit profile details.
-   The system must track user verification status (`UNVERIFIED`, `PENDING`, `VERIFIED`, `SUSPENDED`).

### 3.3 Equipment Management
-   Verified owners must be able to create, update, and delete equipment listings.
-   Listings must support generic specification key-values (category-agnostic).
-   Listings must carry price rates (per day), location neighborhood tags, description, and photo URLs.

### 3.4 Search & Filtering
-   Users must be able to search listings by keyword, category, and price range.
-   Results must be filterable by proximity neighborhood within Coimbatore.

### 3.5 Booking System
-   Renters must be able to request bookings by specifying dates.
-   The system must validate that the requested dates do not overlap with existing bookings.
-   Owners must be able to accept or reject bookings.
-   Handoff check-in and check-out requires both parties to upload confirmation photos.

### 3.6 Reviews & Ratings
-   Users must be able to rate and review each other post-rental.
-   Reviews must be double-blind: they release only when both parties submit or the review window closes.

### 3.7 Admin Dashboard & Manual KYC
-   Users must upload a Government ID and selfie to request verification.
-   Admins must see a pending verification queue with side-by-side photo comparison tools.
-   Admins must be able to approve or reject KYC requests.

### 3.8 Mock Payments & Invoicing
-   The system must calculate booking charges, platform fees, and refundable security deposits.
-   The system must generate an immutable invoice DTO upon booking approval.
-   A mock payment processor must simulate transaction success or failure states.

---

## 4. Non-Functional Requirements
*   **Security**: Password hashing (BCrypt), JWT sessions, role verification gating, and HTTPS data encryption.
*   **Performance**: Search responses must compile in **<200ms** under normal local load.
*   **Maintainability**: Decoupled packages (Clean Architecture), SOLID classes, and high test coverage.
*   **Availability**: 99.9% uptime target.
*   **Database Integrity**: Strict relational constraints in MySQL, transaction rollback handling for bookings, and foreign key cascades.
