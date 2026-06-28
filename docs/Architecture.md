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
├── common/                # Shared utilities and base classes
├── auth/                  # Login, registration, token generation
├── user/                  # Profile management & updates
├── equipment/             # Listing catalog management
├── booking/               # Calendar checks & booking status
├── review/                # Double-blind reviews
├── notification/          # Notification dispatcher
├── admin/                 # Admin KYC panels & moderation
├── payment/               # Mock transactions & invoice compiler
├── kyc/                   # KYC document and file handlers
├── exception/             # Global error handlers
└── util/                  # Helper classes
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

## 3. Frontend Architecture

The React client UI (`frontend/`) is structured to align with our decoupled API endpoints:

```
frontend/src/
├── assets/                # Images, fonts, styles (Vanilla CSS)
├── components/            # Reusable UI widgets (Buttons, Cards, Inputs)
├── pages/                 # Full view layouts (Home, Login, Dashboard, Admin)
├── services/              # API HTTP client configurations (Axios wrappers)
├── context/               # Auth session token context providers
├── App.jsx                # Route declarations and configurations
└── main.jsx               # Render initialization
```
-   **Stateless Views**: Pages only handle display and state delegation.
-   **API Decoupling**: All backend HTTP calls are isolated in `services/` modules, mapping directly to API contracts.
