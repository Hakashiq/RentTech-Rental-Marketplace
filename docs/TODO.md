# RentTech Project TODO List

Track implementation progress of all modules under Stage 1 — Placement Edition.

---

## 1. Project Setup
- `[ ]` Configure Spring Boot skeleton and directory packages
- `[ ]` Configure React Frontend Vite boilerplate
- `[ ]` Set up MySQL local database and configuration properties
- `[ ]` Verify local communication test build

## 2. Authentication & Authorization
- `[ ]` Implement User Registration endpoint
- `[ ]` Implement User Login (JWT generation)
- `[ ]` Set up Spring Security filter chain and configuration
- `[ ]` Implement Token Refresh and Logout helpers
- `[ ]` Unit test security filters and auth controllers

## 3. User Management
- `[ ]` Implement Profile Retrieval (`GET /api/v1/users/me`)
- `[ ]` Implement Profile Updates (`PUT /api/v1/users/me`)
- `[ ]` Implement Role Gating logic (Verified check)

## 4. Equipment Management
- `[ ]` Implement Category database entity and seeding
- `[ ]` Implement Listing Creation (`POST /api/v1/listings`) with dynamic attribute map
- `[ ]` Implement Listing Updates and Deletions
- `[ ]` Implement File/Image Upload helper for listing photos

## 5. Search & Filtering
- `[ ]` Implement text query and category filtering
- `[ ]` Implement neighborhood/location sorting within Coimbatore

## 6. Booking System
- `[ ]` Implement booking date validation use case (prevent overlaps)
- `[ ]` Implement Booking Request endpoint (`POST /api/v1/bookings`)
- `[ ]` Implement Status patch endpoint (Accept/Reject/Cancel)
- `[ ]` Implement Handoff Checklist uploads (check-in/check-out photo links)

## 7. Reviews & Ratings
- `[ ]` Implement double-blind review timing check
- `[ ]` Implement Review Submission endpoint (`POST /api/v1/reviews`)
- `[ ]` Implement user rating aggregates calculator

## 8. Admin Dashboard
- `[ ]` Implement admin roles and access gating
- `[ ]` Create pending lists and user block/moderate API actions

## 9. Manual KYC
- `[ ]` Implement KYC document upload endpoint (`POST /api/v1/kyc/upload`)
- `[ ]` Implement admin KYC resolve action (Approve/Reject)

## 10. Notifications
- `[ ]` Implement system event dispatcher (e.g. Booking Status changed event)
- `[ ]` Implement user notification list retriever

## 11. Mock Payment
- `[ ]` Implement invoicing builder DTO
- `[ ]` Implement payment process simulation (success/fail toggle)

## 12. Deployment
- `[ ]` Compile local build packages
- `[ ]` Complete deployment verify checklists
