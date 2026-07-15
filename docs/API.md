# REST API Specification — RentTech

This document defines the REST API endpoints, JSON request/response contracts, and HTTP status codes for RentTech.

---

## 1. Global API Standards

### 1.1 Base URL
All API paths are mapped at the server root: `http://localhost:8080`

### 1.2 Response Envelope
To ensure consistency, all API endpoints wrap responses in a standard JSON structure:

*   **Success Response**:
    ```json
    {
      "success": true,
      "message": "Operation description",
      "data": { ... }
    }
    ```
*   **Error Response**:
    ```json
    {
      "success": false,
      "message": "Error classification message",
      "errors": [
        "Detail error reason 1",
        "Detail error reason 2"
      ]
    }
    ```

### 1.3 Standard HTTP Status Codes
*   `200 OK`: Request succeeded.
*   `201 Created`: Resource successfully created.
*   `400 Bad Request`: Input validation or logical checks failed.
*   `401 Unauthorized`: Token missing, malformed, expired, or login credentials wrong.
*   `403 Forbidden`: Authenticated user lacks required role (e.g. USER attempting ADMIN resource) OR has not completed identity verification (KYC) for a transactional request (e.g. chat, booking, payment, listing).
*   `404 Not Found`: Resource does not exist.
*   `500 Server Error`: Internal system error.

---

## 2. Core API Endpoints

### 2.1 Authentication & Registration
*   `POST /auth/register` : Create a new user account.
*   `POST /auth/login` : Authenticate credentials, return JWT access token.
*   `POST /auth/logout` : Clear authentication contexts.

#### [POST] `/auth/login` (Example Payload)
-   **Request**:
    ```json
    {
      "email": "user@renttech.com",
      "password": "user123"
    }
    ```
-   **Response (200 OK)**:
    ```json
    {
      "success": true,
      "message": "Login successful",
      "data": {
        "token": "eyJhbGciOiJIUzI1NiJ9.eyJ...",
        "id": 1,
        "fullName": "Default User",
        "email": "user@renttech.com",
        "role": "ROLE_USER"
      }
    }
    ```

### 2.2 User Profiles
*   `GET /users/me` : Fetch authenticated user details.

#### [GET] `/users/me` (Response Example)
-   **Response (200 OK)**:
    ```json
    {
      "success": true,
      "message": "User profile retrieved successfully",
      "data": {
        "id": 1,
        "fullName": "Default User",
        "email": "user@renttech.com",
        "role": "ROLE_USER",
        "averageRating": 4.5,
        "totalReviews": 12,
        "kycVerified": false
      }
    }
    ```

### 2.3 Temporary Verification Endpoint
*   `GET /admin/test` : Admin-only test endpoint (returns `200 OK` for ADMIN, `403` for USER, `401` for Guest).

### 2.4 Equipment Management (Catalog)
*   `GET /equipment` : Fetch all available equipment listings (Public). Supports pagination and sorting (e.g. `?page=0&size=10&sort=dailyRentalPrice,asc`).
*   `GET /equipment/{id}` : Fetch specific listing details (Public).
*   `GET /equipment/my` : Fetch listings owned by authenticated caller (Auth required).
*   `POST /equipment` : Create a new listing (Auth required).
*   `PUT /equipment/{id}` : Edit own listing (Owner only).
*   `DELETE /equipment/{id}` : Soft-delete own listing (Owner only, marks deleted=true and INACTIVE).
*   `GET /equipment/search` : Search active listings by category, city, or status (Public). Supports pagination and sorting.

### 2.5 Equipment Image Management
*   `POST /equipment/{id}/images` : Upload an image to an equipment listing (Owner only, max 5 images, max 5MB, format: JPG/JPEG/PNG/WEBP).
*   `GET /equipment/{id}/images` : Retrieve image metadata list for an equipment listing (Public).
*   `DELETE /equipment/{id}/images/{imageId}` : Delete an equipment image (Owner only).

#### [POST] `/equipment/{id}/images` (Example Request)
-   **Content-Type**: `multipart/form-data`
-   **Body Parameter**: `file` (Multipart file)
-   **Response (200 OK)**:
    ```json
    {
      "success": true,
      "message": "Image uploaded successfully",
      "data": {
        "id": 1,
        "equipmentId": 3,
        "fileName": "f523bbb9-97c2-4967-85f5-d3e42479918d_test.jpg",
        "originalFileName": "test.jpg",
        "contentType": "image/jpeg",
        "fileSize": 1024,
        "imageUrl": "/uploads/equipment/3/f523bbb9-97c2-4967-85f5-d3e42479918d_test.jpg",
        "uploadedAt": "2026-06-29T14:32:16Z"
      }
    }
    ```

#### [POST] `/equipment` (Example Payload)
-   **Request**:
    ```json
    {
      "title": "Canon EOS R5",
      "description": "8K mirrorless camera with 24-105mm kit lens.",
      "category": "Cameras",
      "brand": "Canon",
      "model": "EOS R5",
      "equipmentCondition": "Like New",
      "dailyRentalPrice": 2500.00,
      "securityDeposit": 15000.00,
      "availabilityStatus": "AVAILABLE",
      "city": "Coimbatore",
      "area": "Peelamedu"
    }
    ```
-   **Response (201 Created)**:
    ```json
    {
      "success": true,
      "message": "Equipment listing created successfully",
      "data": {
        "id": 1,
        "title": "Canon EOS R5",
        "category": "Cameras",
        "dailyRentalPrice": 2500.00,
        "securityDeposit": 15000.00,
        "availabilityStatus": "AVAILABLE",
        "ownerEmail": "user@renttech.com"
      }
    }
    ```

### 2.6 Booking System
*   `POST /bookings` : Request an item booking (Auth required).
*   `GET /bookings/my` : Fetch booking requests submitted by the authenticated renter (Auth required).
*   `GET /bookings/owner` : Fetch incoming booking requests for equipment owned by caller (Auth required).
*   `GET /bookings/{id}` : Fetch detailed booking details (Owner or Renter only).
*   `PUT /bookings/{id}/accept` : Accept a pending booking request (Owner only).
*   `PUT /bookings/{id}/reject` : Reject a pending booking request (Owner only).
*   `PUT /bookings/{id}/cancel` : Cancel a pending booking request (Renter only).

#### [POST] `/bookings` (Example Payload)
-   **Request**:
    ```json
    {
      "equipmentId": 2,
      "startDate": "2026-07-04",
      "endDate": "2026-07-09"
    }
    ```
-   **Response (201 Created)**:
    ```json
    {
      "success": true,
      "message": "Booking request created successfully",
      "data": {
        "id": 1,
        "equipmentId": 2,
        "equipmentTitle": "DJI Mavic 3 Pro",
        "renterId": 5,
        "renterEmail": "user_b@renttech.com",
        "ownerId": 2,
        "ownerEmail": "user@renttech.com",
        "startDate": "2026-07-04",
        "endDate": "2026-07-09",
        "totalPrice": 15000.00,
        "bookingStatus": "PENDING"
      }
    }
    ```

### 2.7 Reviews & Ratings & booking completion
*   `POST /reviews` : Submit post-rental review (Auth required).
*   `GET /reviews/user/{id}` : Retrieve reviews left for a user (Public).
*   `GET /reviews/equipment/{equipmentId}` : Retrieve reviews left for an equipment (Public).
*   `DELETE /admin/reviews/{id}` : Delete an inappropriate review (Admin only).
*   `PUT /bookings/{id}/complete` : Transition booking from ACCEPTED to COMPLETED status (Auth required).

#### [POST] `/reviews` (Example Payload)
-   **Request**:
    ```json
    {
      "bookingId": 5,
      "rating": 5,
      "comment": "Outstanding drone and excellent customer support by owner!"
    }
    ```
-   **Response (201 Created)**:
    ```json
    {
      "success": true,
      "message": "Review submitted successfully",
      "data": {
        "id": 1,
        "bookingId": 5,
        "equipmentId": 8,
        "equipmentTitle": "Test Review Drone",
        "reviewerId": 9,
        "reviewerName": "Renter Demo",
        "reviewerEmail": "renter@demo.com",
        "revieweeId": 10,
        "revieweeName": "Owner Demo",
        "revieweeEmail": "owner@demo.com",
        "rating": 5,
        "comment": "Outstanding drone and excellent customer support by owner!",
        "createdAt": "2026-07-01T14:41:15"
      }
    }
    ```

### 2.8 Admin KYC Document Submissions
*   `POST /kyc/submit` : Upload identity documents and selfies (Auth required, returns PENDING status).
*   `GET /kyc/my` : Retrieve caller's latest KYC details (Auth required).
*   `PUT /kyc/resubmit` : Resubmit files after rejection (Auth required).
*   `GET /admin/kyc` : Fetch KYC requests queue (Admin only, optional `status` filter).
*   `GET /admin/kyc/{id}` : Retrieve detailed request structure (Admin only).
*   `PUT /admin/kyc/{id}/approve` : Approve request (Admin only, user is marked verified).
*   `PUT /admin/kyc/{id}/reject` : Reject request (Admin only, expects `rejectionReason` in body).
*   `GET /admin/kyc/{id}/files/{fileType}` : Securely retrieve uploaded files (Admin only, fileType is `front`, `back`, or `selfie`).

### 2.9 In-App Notifications
*   `GET /notifications?page=0&size=20` : Retrieve paginated notifications for current user (Auth required, newest first).
*   `GET /notifications/unread-count` : Retrieve caller's unread notifications count (Auth required).
*   `PUT /notifications/{id}/read` : Mark a notification as read (Auth required, ownership verified).
*   `PUT /notifications/read-all` : Mark all caller notifications as read (Auth required).
*   `DELETE /notifications/{id}` : Permanently delete a notification (Auth required, ownership verified).
*   `POST /admin/notifications/system` : Broadcast a system notification to all users (Admin only).

### 2.10 Mock Payments & Deposits
*   `POST /payments` : Initiate a payment transaction (Auth required, only renter can trigger).
*   `GET /payments/{id}` : Retrieve payment transaction details (Auth required, owner/renter/admin permitted).
*   `GET /payments/my` : Compile logged-in renter's transaction history logs (Auth required).
*   `POST /payments/{id}/retry?simulateStatus={SUCCESS/FAILED}` : Retry a FAILED transaction (Auth required, only renter permitted).
*   `POST /payments/{id}/refund-deposit` : Refund security deposit (Admin only, allowed only after booking status is COMPLETED).
*   `GET /payments/invoice/{bookingId}` : Generate tax invoice billing parameters (Auth required, owner/renter permitted).
*   `GET /admin/payments` : Fetch all system payments logs (Admin only).
