# RentTech Project TODO List

Track implementation progress of all modules under Stage 1 — Placement Edition.

---

## 1. Project Setup
- `[x]` Configure Spring Boot skeleton and directory packages
- `[x]` Configure React Frontend Vite boilerplate
- `[x]` Set up MySQL local database and configuration properties
- `[x]` Verify local communication test build

## 2. Authentication & Authorization
- `[x]` Implement User Registration endpoint
- `[x]` Implement User Login (JWT generation)
- `[x]` Set up Spring Security filter chain and configuration
- `[x]` Implement Token Refresh and Logout helpers
- `[x]` Unit test security filters and auth controllers

## 3. User Management
- `[x]` Implement Profile Retrieval (Basic GET /users/me complete)
- `[ ]` Implement Profile Updates (`PUT /api/v1/users/me`)
- `[x]` Implement Role Gating logic (Verified check)

## 4. Equipment Management
- `[x]` Implement Category mapping and fields
- `[x]` Implement Listing Creation (`POST /equipment`)
- `[x]` Implement Listing Updates and Deletions (Soft-delete complete)
- `[x]` Implement File/Image Upload helper for listing photos (Local Storage complete)

## 5. Search & Filtering
- `[x]` Implement text query and category filtering
- `[x]` Implement neighborhood/location sorting within Coimbatore

## 6. Booking System
- `[x]` Implement booking date validation use case (prevent overlaps)
- `[x]` Implement Booking Request endpoint (`POST /bookings`)
- `[x]` Implement Status endpoints (Accept/Reject/Cancel)
- `[ ]` Implement Handoff Checklist uploads (check-in/check-out photo links)

## 7. Reviews & Ratings
- `[x]` Implement double-blind review timing check
- `[x]` Implement Review Submission endpoint (`POST /reviews`)
- `[x]` Implement user rating aggregates calculator

## 8. Admin Dashboard
- `[x]` Implement admin roles and access gating (Gated /admin/** paths complete)
- `[x]` Create pending lists and user block/moderate API actions

## 9. Manual KYC
- `[x]` Implement KYC document upload endpoint (`POST /kyc/submit` and `/kyc/resubmit` complete)
- `[x]` Implement admin KYC resolve action (Approve/Reject)

## 10. Notifications
- `[x]` Implement database-driven notifications and index optimizations
- `[x]` Implement paginated list retriever and read status toggles
- `[x]` Integrate notifications triggers across booking, kyc, and reviews
- `[x]` Implement frontend bell navigation, counter, drawer, and system broadcast

## 11. Mock Payment
- `[x]` Implement Payment entities, enums, repositories, and composite unique indexes
- `[x]` Implement initiate, retry, refund, and invoice REST endpoints with auth gates
- `[x]` Create frontend checkout wizard, payment outcome simulations, and invoice prints
- `[x]` Add admin payments tab and security deposit release dashboard action

## 12. Deployment & Finalization
- `[x]` Separate dev/prod profile configurations and environment variables
- `[x]` Incorporate SLF4J logging across all domain service transactions
- `[x]` Create 13 portfolio learning guides and E2E interview prep docs
- `[x]` Perform full regression tests with 100% success across 8 PowerShell scripts
- `[x]` Complete deployment verify checklists
