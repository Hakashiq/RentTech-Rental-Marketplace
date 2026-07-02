# Change Log — RentTech

Tracks milestone completion logs and strategic strategy updates.

---

## [1.12.0] — 2026-07-02

### Added
-   **Operational SLF4J Logging**: Added structured SLF4J logging across core services (auth, kyc, bookings, payments, and equipment) tracking login sessions, submissions, checkout simulations, and refunds.
-   **Separated Configurations**: Split properties into `application.yml` (base), `application-dev.yml` (development), and `application-prod.yml` (production using environment placeholders).
-   **File Streaming Resolution**: Fixed admin KYC document streaming paths, correctly resolving uploads relative to secure directories.
-   **13 Portfolio Learning Guides**: Created simple-English guides covering Clean Architecture, JWT security filters, overlap checking logic, S3/Stripe integration scopes, database indices, and placement interview questions.
-   **Full Regression Test Suite**: Updated and executed all 8 E2E verification test scripts with 100% success rate.
-   **Final Deliverables**: Produced E2E Walkthroughs, final architecture reports, and quantitative system metrics.

---

## [1.11.0] — 2026-07-02

### Added
-   **Mock Payments System**: Designed a simulated payment workflow using mock gateways (Card, UPI, Wallet, Net Banking) to verify peer-to-peer equipment rental transactions.
-   **Security Deposit Handling**: Stored and tracked security deposits independently of rental charges. Enabled admins to trigger security deposit refunds for completed bookings.
-   **Structured Payment Summaries & Invoices**: Generated unique invoice numbers (`INV-YYYYMMDD-XXXXXX`) and returned structured payment details mapping rental subtotal, security deposits, grand totals, and status markers.
-   **REST API Endpoints**: Exposed `/payments` (POST), `/payments/{id}` (GET), `/payments/my` (GET), `/payments/{id}/retry` (POST), `/payments/{id}/refund-deposit` (POST), and `/payments/invoice/{bookingId}` (GET).
-   **Gated Validation Rules**: Implemented strict validation checks enforcing that only renters can pay or retry transactions, only participants can view invoices, and only admins can process refunds.
-   **Checkout & Success/Failure Screens**: Developed a checkout view with gear details, payment selection, and simulation toggles (SUCCESS/FAILED). Built success/failure confirmation panels.
-   **Tax Invoice View**: Built a printable Tax Invoice sheet detailing owner and renter profiles, billing breakdowns, and a "Print Invoice" browser trigger.
-   **PO Learning Companion**: Added guide `docs/learning/Payments_Simple_Explanation.md` explaining payment vs capture, deposits, and real Stripe/Razorpay integrations.

---

## [1.10.0] — 2026-07-02

### Added
-   **In-App Notification Center**: Built an internal, database-driven notification center alerts component.
-   **REST API Endpoints**: Exposed `/notifications` (GET, paginated), `/notifications/unread-count` (GET), `/notifications/{id}/read` (PUT), `/notifications/read-all` (PUT), `/notifications/{id}` (DELETE), and `/admin/notifications/system` (POST).
-   **Dynamic Event Triggers**: Automatically generates specific notifications on booking request creation, acceptance, rejection, cancellation, KYC resolution approval/rejection, and review receipt.
-   **Composite Index Optimization**: Added composite database index `idx_notification_recipient_read_created` over `recipient_id`, `is_read`, and `created_at` fields to optimize unread count checks and list queries.
-   **Bell Navigation & Unread Counter**: Integrated a header bell icon with red unread count bubble polling the backend every 10 seconds.
-   **Notifications Drawer & Empty States**: Created a right slideover drawer displaying paginated alerts, type icons, relative timestamps (e.g. "Just now", "2 hours ago"), deletion controls, and a friendly empty state.
-   **System Broadcast Announcer**: Enabled admins to broadcast SYSTEM announcements creating individual notification entries for all active users.
-   **PO Learning Companion**: Added guide `docs/learning/Notifications_Simple_Explanation.md` explaining polling vs. WebSockets.

---

## [1.9.0] — 2026-07-01

### Added
-   **Reviews & Ratings Module**: Implemented a complete peer-to-peer review subsystem where users can evaluate each other after completing bookings.
-   **REST API Endpoints**: Exposed `/reviews` (POST), `/reviews/user/{id}` (GET), `/reviews/equipment/{equipmentId}` (GET), and `/admin/reviews/{id}` (DELETE).
-   **Booking Completion Transition**: Added `PUT /bookings/{id}/complete` to transition bookings to `COMPLETED` and release equipment availability.
-   **Automated Aggregate Recalculation**: Automatically updates user average rating and review counts on review creation and admin deletion.
-   **Star Rating Component**: Developed a reusable `StarRating` element supporting display and interactive modes.
-   **Reviews Frontend Interfaces**: Integrated review lists into equipment details and profile dashboard pages. Developed a booking-triggered feedback modal.
-   **Admin Moderation tab**: Enabled administrators to look up reviews by user/equipment ID and delete inappropriate comments.
-   **PO Learning Companion**: Added simple concept guide `docs/learning/Reviews_Simple_Explanation.md`.

---

## [1.8.0] — 2026-07-01

### Added
-   **React Frontend Integration**: Fully implemented a modern React application with Vite, React Router, Axios, Tailwind CSS v4, React Hook Form, and Lucide Icons.
-   **Client API & Auth Context**: Integrated `AuthContext` to manage token retrieval, auto-profile loading (`GET /users/me`), and automatic JWT header injection interceptors.
-   **Protected Gated Routing**: Configured private route guards blocking guests from dashboards/listings, and role-based guards protecting the Admin Console.
-   **KYC Submission & Status Indicators**: Integrated Aadhaar/PAN/Passport document forms, secure file uploads, and a dynamic banner warning users if KYC is missing, pending, or rejected.
-   **Admin Verification Console**: Created reviews interface for pending requests. Previews secure front, back, and selfie files using Axios blob-to-object URLs, with approvals and rejection reason forms.
-   **Equipment Listings CRUD**: Added creation, updates, and soft-delete listings interfaces, supporting sequential multi-file image uploads.
-   **Booking Date Calculators & Overlap Conflicts**: Integrated start/end date selectors with dynamic price calculators. Implemented friendly modal alerts for booking conflicts (409 Conflict) and security redirects.
-   **Responsive Design**: Implemented fluid layouts with desktop lists, responsive grid cards, and mobile sidebar navigation drawer menus.

---

## [1.7.0] — 2026-06-29

### Added
-   **Manual KYC Workflow**: Implemented identity verification where users submit documents and selfies, and admins review them.
-   **KYC Status Tracking**: Modeled `KYCVerification` entity and `KYCStatus` enum (PENDING, APPROVED, REJECTED) with auditing fields.
-   **Security upload partition**: Isolated document uploads in `secure-uploads/kyc/{userId}/` outside public web mappings.
-   **Gated REST Endpoints**: Exposed user endpoints (`POST /kyc/submit`, `GET /kyc/my`, `PUT /kyc/resubmit`) and admin endpoints (`GET /admin/kyc`, `GET /admin/kyc/{id}`, `PUT /admin/kyc/{id}/approve`, `PUT /admin/kyc/{id}/reject`).
-   **Secure Streaming Endpoint**: Added `GET /admin/kyc/{id}/files/{fileType}` for admins to safely stream private document file bytes.
-   **Equipment Listing KYC Gating**: Refactored `EquipmentService` and `EquipmentImageService` to block unapproved users from creating/updating listings or uploading listing photos.
-   **PowerShell Integration suite**: Created and executed 10 test cases confirming user verification transitions, duplicate blockings, unapproved user gating, admin approvals, admin rejections with reasons, resubmissions, and secure file streaming checks.
-   **Learning Companion File**: Created simplified concept guide `docs/learning/KYC_Simple_Explanation.md` for student onboarding.

---

## [1.6.0] — 2026-06-29

### Added
-   **Image Subsystem**: Implemented local multipart file upload management for equipment listings.
-   **REST Controllers**: Exposed endpoints `/equipment/{id}/images` (POST/GET) and `/equipment/{id}/images/{imageId}` (DELETE) for listing metadata.
-   **Decoupled Storage Abstraction**: Introduced a `StorageService` interface and `LocalStorageService` implementation, enabling future cloud storage migration (S3/Cloudinary) without database refactoring.
-   **Resource Static Mapping**: Mapped `/uploads/**` to serve files statically from the local file system.
-   **Pagination & Sorting**: Integrated paginated list fetches (`Pageable` default limits) and sorting orders on search/catalog browse queries.
-   **Soft Delete**: Converted equipment listing delete requests to flip a `deleted` flag and set `INACTIVE` state, retaining database rows for historical bookings while hiding them from browse results.
-   **Image Constraint Validations**: Configured file validations blocking empty uploads, oversized files (> 5MB), unsupported types (non JPG/JPEG/PNG/WEBP), and listings exceeding the maximum limit of 5 images.
-   **PowerShell Integration suite**: Implemented and executed 10 test cases confirming pagination sorting, image uploading, static retrieval, size/type constraint checks, upload limit checks, metadata listing, delete cleaning, and soft-delete visibility.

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
