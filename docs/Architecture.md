# System Architecture — RentTech

RentTech is designed using **Clean Architecture** patterns adapted for a monolithic deployment. The goal is to decouple business logic from external frameworks, databases, and UI systems, ensuring maintainability and testability.

---

## 1. Clean Architecture Layers

```
+-------------------------------------------------------------+
|                     Infrastructure Layer                    |
|  (Spring Controllers, JPA Repositories, Configs, React UI)  |
+------------------------------+------------------------------+
                               |
                               v
+------------------------------+------------------------------+
|                      Application Layer                      |
|             (Use Cases, Service Interfaces, DTOs)           |
+------------------------------+------------------------------+
                               |
                               v
+------------------------------+------------------------------+
|                        Domain Layer                         |
|             (Core Entities, Business Logic Rules)           |
+-------------------------------------------------------------+
```

1.  **Domain Layer (Core)**: Contains the pure business entities (e.g. `User`, `Listing`, `Booking`, `Review`) and core business rules (e.g. date validation, fee calculations). It is completely independent of Spring Boot, Hibernate, or MySQL.
2.  **Application Layer**: Contains use cases and service interfaces. It coordinates data transfer between the web controller and the domain layer using Data Transfer Objects (DTOs).
3.  **Infrastructure Layer (External)**: Contains concrete framework integrations:
    -   Spring Web Controllers mapping endpoints to use cases.
    -   Spring Data JPA repositories saving data to MySQL.
    -   Security filter configurations (JWT parsing).
    -   React client UI.

---

## 2. Backend Package Structure

To ensure modularity and clean boundaries, we organize the backend codebase using a **Feature-Based Layout**:

```
backend/src/main/java/com/renttech/
├── config/                # Global system configurations
├── security/              # Spring Security configuration & JWT filter
├── common/                # Shared utilities and database updates
├── exception/             # Global error and custom exception handlers
├── util/                  # Helper classes
└── modules/               # Feature-by-Package modules
    ├── auth/              # Login, registration, token generation
    ├── user/              # Profile management & ratings aggregates
    ├── equipment/         # Listing catalog & local storage images
    ├── booking/           # Calendar checks & booking state transitions
    ├── payment/           # Mock transactions, escrows & invoices
    ├── review/            # Double-blind peer reviews
    ├── kyc/               # KYC document upload & verification
    ├── notification/      # paginated in-app notifications center
    └── admin/             # Admin moderation and KYC resolving
```

### Feature Module Internals
Each active feature module (e.g., `booking/`) contains only the classes it requires, structured in layers:
-   `controller/`: REST endpoint mappings (Infrastructure).
-   `service/`: Use-case implementation (Application).
-   `repository/`: Spring Data JPA interfaces (Infrastructure).
-   `entity/`: Database relational model mappings (Infrastructure/Domain).
-   `dto/`: Data serialization payloads.
-   `mapper/`: Decoupling conversion helper (Entities $\leftrightarrow$ DTOs).

---

## 3. Frontend Architecture & Public Flow Routing

The React client UI (`frontend/`) is structured to align with our decoupled API endpoints:

```
frontend/src/
├── assets/                # Images, fonts, styles (Vanilla CSS)
├── components/            # Reusable UI widgets (KYCModal, ReviewCard, StarRating)
├── pages/                 # Full view layouts (Home, BrowseCatalog, Details, Admin)
├── api/                   # API HTTP client configurations (Axios wrappers)
├── context/               # Auth session token context providers
├── App.jsx                # Route declarations and configurations
└── main.jsx               # Render initialization
```
-   **Public Routes**: Routes `/` (Home landing marketing page), `/browse` (Equipment Catalog grid), and `/equipment/:id` (Details specs and reviews view) are exposed outside of `ProtectedRoute` wrappers to allow guest access.
-   **KYC / Auth Gating**: Gated operations (e.g. chat, booking, payment, listing) are checked at:
    1. **UI Layer**: Gated buttons trigger redirects (for guests) or show `KYCModal` prompting identity upload (for unverified accounts).
    2. **Domain/Service Layer**: Backend business services (e.g. `BookingService.java`, `ConversationService.java`) validate `user.isKycVerified()` and throw `UnauthorizedKYCAccessException` on invalid actions, providing defense-in-depth protection.
-   **Profile Data Synced**: The `kycVerified` flag is synced to `UserResponse` DTO on login/profile fetches, allowing reactive UI states without polling.
