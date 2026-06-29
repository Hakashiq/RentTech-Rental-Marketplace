# Change Log — RentTech

Tracks milestone completion logs and strategic strategy updates.

---

## [1.5.0] — 2026-06-29

### Added
-   **Booking Core Module**: Implemented full lifecycle of rental requests (PENDING, ACCEPTED, REJECTED, CANCELLED).
-   **REST Controllers**: Exposed endpoints `/bookings`, `/bookings/my`, `/bookings/owner`, `/bookings/{id}`, `/bookings/{id}/accept`, `/bookings/{id}/reject`, and `/bookings/{id}/cancel`.
-   **Automated Price Calculation**: Service-level calculation computing total rental price based on (rental days * daily rental price).
-   **Overlap Resolution Logic**: Implemented database validation checking that no two overlapping ACCEPTED bookings can exist for the same equipment.
-   **Business Gating Rules**: Prevented users from booking their own items, verified equipment is AVAILABLE, blocked past start dates, and verified renter/owner action authorizations.
-   **PowerShell Integration suite**: Implemented and executed 11 test cases confirming booking request creation, correct pricing, self-booking rejection, date ranges validation, owner accept/reject flow, renter cancel flow, overlap blocking, and list queries.

---

## [1.4.0] — 2026-06-29

### Added
-   **Equipment Module**: Implemented CRUD operations for high-value technology equipment (laptops, cameras, drones, etc.).
-   **REST Controllers**: Created endpoints `/equipment`, `/equipment/{id}`, `/equipment/my`, and `/equipment/search`.
-   **JPA Search Queries**: Added custom JpaRepository filters matching categories, cities (defaulting to Coimbatore), and availability statuses.
-   **Ownership Security Authorization**: Gated update/delete actions to authenticated listing owners, returning `403 Forbidden` for violations.
-   **Validation Constraints**: Configured validation rules preventing negative daily prices and empty names.
-   **PowerShell Integration Verification**: Implemented and executed 11 test cases confirming creation, updates, deletions, listings, searches, validation checks, and role authorization.

---

## [1.3.0] — 2026-06-29

### Added
-   **Security Subsystem**: Integrated Spring Security with JWT stateless session filters.
-   **REST Controller Layer**: Exposed endpoints `/auth/register`, `/auth/login`, `/auth/logout`, `/users/me` and `/admin/test` conforming to API design patterns.
-   **Relational Mapping**: Created `User` and `Role` database entities in MySQL with default seeders (ROLE_USER, ROLE_ADMIN, default user, default admin).
-   **Boilerplate Optimization**: Re-engineered classes without Lombok to avoid compilation dependency issues.
-   **Verification suite**: Implemented and executed PowerShell integration tests verifying security access, JWT validation, SQL injection blocks, and duplicate email rejections.

---

## [1.2.0] — 2026-06-28

### Added
-   Adopted **Accelerated Placement Edition** strategy and set project directory to `D:\Antigravity\renttech`.
-   Initialized the core engineering documentation under `D:\Antigravity\renttech\docs/`:
    -   `README.md` (Product summary & module priorities).
    -   `SRS.md` (Functional & non-functional requirements specification).
    -   `Architecture.md` (Clean Architecture packages & layers layout).
    -   `ERD.md` (MySQL database schemas, foreign keys, and indexes).
    -   `API.md` (Version 1 REST API contracts & payloads).
    -   `TODO.md` (Feature tracking checklist by module).
    -   `Deployment.md` (Initial release benchmarks).
-   Created ADR `Documentation/ADR/ADR-005-Accelerated-Strategy.md` documenting this transition.
-   Cleaned up all previous loose directories under the workspace root to ensure a 10% documentation footprint.
