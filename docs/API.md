# REST API Specification — RentTech

This document defines the REST API endpoints, JSON request/response contracts, and HTTP status codes for RentTech.

---

## 1. Global API Standards

### 1.1 Base URL
All API paths are versioned under: `/api/v1`

### 1.2 Response Envelope
To ensure consistency, all API endpoints wrap responses in a standard JSON structure:

*   **Success Response**:
    ```json
    {
      "success": true,
      "data": { ... }
    }
    ```
*   **Error Response**:
    ```json
    {
      "success": false,
      "error": {
        "code": "BAD_REQUEST",
        "message": "Detailed error message here",
        "details": [ "Specific field validation failure" ]
      }
    }
    ```

### 1.3 Standard HTTP Status Codes
*   `200 OK`: Request succeeded.
*   `201 Created`: Resource successfully created.
*   `400 Bad Request`: Input validation failed.
*   `401 Unauthorized`: Token missing or invalid.
*   `403 Forbidden`: Authenticated user lacks required role (e.g. not verified).
*   `404 Not Found`: Resource does not exist.
*   `500 Server Error`: Internal framework failure.

---

## 2. Core API Endpoints

### 2.1 Authentication & Registration
*   `POST /api/v1/auth/register` : Create a new user profile.
*   `POST /api/v1/auth/login` : Authenticate credentials, return JWT.

#### [POST] `/api/v1/auth/login` (Example Payload)
-   **Request**:
    ```json
    {
      "email": "user@example.com",
      "password": "SecurePassword123"
    }
    ```
-   **Response (200 OK)**:
    ```json
    {
      "success": true,
      "data": {
        "token": "eyJhbGciOiJIUzI1NiIsIn...",
        "email": "user@example.com",
        "role": "ROLE_UNVERIFIED"
      }
    }
    ```

### 2.2 User Profiles
*   `GET /api/v1/users/me` : Fetch authenticated user details.
*   `PUT /api/v1/users/me` : Update profile settings.

### 2.3 Equipment Management (Catalog)
*   `GET /api/v1/listings` : Search and query active listings.
*   `GET /api/v1/listings/{id}` : Fetch detailed listing.
*   `POST /api/v1/listings` : Create a listing (Verified users only).
*   `PUT /api/v1/listings/{id}` : Edit a listing.
*   `DELETE /api/v1/listings/{id}` : Remove a listing.

#### [POST] `/api/v1/listings` (Example Payload)
-   **Request**:
    ```json
    {
      "title": "Sony A7 IV Camera",
      "description": "Professional mirrorless camera, comes with 24-70mm lens.",
      "categoryId": 2,
      "dayRate": 1500.00,
      "securityDeposit": 10000.00,
      "neighborhood": "Peelamedu",
      "specifications": {
        "resolution": "33MP",
        "lensMount": "Sony E-mount"
      }
    }
    ```
-   **Response (201 Created)**:
    ```json
    {
      "success": true,
      "data": {
        "id": 102,
        "title": "Sony A7 IV Camera",
        "status": "AVAILABLE",
        "createdAt": "2026-06-28T10:30:00Z"
      }
    }
    ```

### 2.4 Booking System
*   `POST /api/v1/bookings` : Request an item booking.
*   `PATCH /api/v1/bookings/{id}/status` : Accept/Reject/Complete status transitions.
*   `POST /api/v1/bookings/{id}/handoff` : Upload check-in/out verification checklists.

### 2.5 Reviews & Ratings
*   `POST /api/v1/reviews` : Submit post-rental review.

### 2.6 Admin KYC Document Submissions
*   `POST /api/v1/kyc/upload` : Upload identity documents and selfies.
*   `GET /api/v1/admin/kyc/pending` : Fetch pending KYC reviews queue (Admin only).
*   `POST /api/v1/admin/kyc/{id}/resolve` : Approve/Reject document.
