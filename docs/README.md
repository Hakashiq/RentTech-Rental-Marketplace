# RentTech — Product Overview & Portfolio Roadmap

RentTech is a production-quality, placement-ready peer-to-peer (P2P) technology equipment rental marketplace. It is designed to demonstrate professional software engineering practices, clean architecture, SOLID design principles, and automated testing.

---

## 1. Product Summary
*   **What RentTech Is**: A secure web application connecting tech equipment owners (Lessees/Owners) with verified renters (Lessors/Renters) within Coimbatore, India.
*   **Why It Exists**: To solve the technology asset utilization gap. electronics depreciation is rapid, and gadgets often sit idle. Creators, students, and freelancers need temporary access to tools but cannot justify retail purchase costs.
*   **Who It Serves**: College students, freelance photographers/videographers, content creators, and local tech owners.
*   **Primary Business Problem**: Lack of trust. P2P listing of high-value gear (laptops, cameras, drones) on open classified boards carries high risks of theft, fraud, and uncompensated damage.
*   **Primary Value Proposition**: 
    -   *For Renters*: Low-cost, localized access to verified tech gear nearby.
    -   *For Owners*: Secure, deposit-backed passive income from idle assets.

---

## 2. Product Perspective & Model
RentTech operates as an **asset-light matchmaker**. The platform never owns or warehouses inventory. It coordinates transaction scheduling, verifies user identities (manual KYC), manages refundable security deposits, and logs handoff inspections via pre- and post-rental photo checklists.

---

## 3. Implementation Modules & Priority
Stage 1 (Placement Edition) features are implemented in the following sequence:
1.  **Project Setup**: Spring Boot and React boilerplate initialization.
2.  **Authentication & Authorization**: Spring Security + JWT authentication.
3.  **User Management**: User profiles, roles (`UNVERIFIED`, `VERIFIED`, `ADMIN`).
4.  **Equipment Management**: Catalog listing and specifications.
5.  **Search & Filtering**: Proximity neighborhood queries.
6.  **Booking System**: Availability calendar checking and status transitions.
7.  **Reviews & Ratings**: Double-blind review feedback cycles.
8.  **Admin Dashboard**: Document verification and user moderation.
9.  **Manual KYC**: ID and selfie file upload processing.
10. **Notifications**: Status alerts.
11. **Mock Payment**: Billing and invoice compilers.
12. **Deployment**: Production hosting.

---

## 4. Documentation Index
All core design specifications are maintained in the `docs/` folder:
-   **[SRS.md](file:///D:/Antigravity/renttech/docs/SRS.md)**: Software Requirements Specification.
-   **[Architecture.md](file:///D:/Antigravity/renttech/docs/Architecture.md)**: Clean Architecture package design.
-   **[ERD.md](file:///D:/Antigravity/renttech/docs/ERD.md)**: Relational Database Schema.
-   **[API.md](file:///D:/Antigravity/renttech/docs/API.md)**: REST API contracts and payloads.
-   **[TODO.md](file:///D:/Antigravity/renttech/docs/TODO.md)**: Prioritized checklists.
-   **[CHANGELOG.md](file:///D:/Antigravity/renttech/docs/CHANGELOG.md)**: Execution logs.
-   **[Deployment.md](file:///D:/Antigravity/renttech/docs/Deployment.md)**: Hosting configuration guide.
