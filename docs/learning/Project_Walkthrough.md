# RentTech Project Walkthrough Guide

Welcome! This guide explains the entire RentTech application from start to finish. It details the problem statement, overall architecture, user journey, and module interactions in simple English, as if teaching another final-year student.

---

## 1. Problem Statement
In today's creator economy, high-end technology (like 8K cinema cameras, heavy-duty drones, and high-performance laptops) is expensive to buy. Many students and freelancers need this gear for short-term projects but cannot afford to purchase it. Conversely, many owners have expensive gear sitting idle in drawers. 

**RentTech** solves this by providing a peer-to-peer (P2P) technology rental marketplace. It connects owners looking to monetize their gear with renters who need short-term access, establishing trust through manual KYC verifications and secure payment escrows.

---

## 2. Overall Architecture
RentTech is built using Java Spring Boot (Backend) and React (Frontend), backed by a MySQL database. 

It follows **Clean Architecture**:
*   **Frontend (React)**: Beautiful interface built using Google Stitch design system guidelines. It communicates with the backend via secure API calls.
*   **API Security (Spring Security + JWT)**: Intercepts all requests, validating user tokens in a stateless, password-encrypted sandbox.
*   **Services (Business Logic)**: Houses calculations, date overlaps, status checks, and reputation engines.
*   **Database (MySQL)**: Organizes profiles, listings, bookings, escrows, and logs securely.

---

## 3. The User Journey: Step-by-Step

### Step 1: Registration & KYC Document Upload
A new user joins the platform.
*   To list or rent equipment, they must first complete identity verification.
*   They upload a scan of their ID (Aadhaar/Driver's License) and a live selfie.
*   The system creates a KYC record in `PENDING` status and isolates documents in a secure folder.

### Step 2: Admin Review Dashboard
An administrator reviews submissions.
*   Admins log into the **Admin Console** to examine document matches.
*   If correct, the admin clicks **Approve**, updating the user's profile to `kyc_verified = true`.
*   If blurry, they click **Reject**, entering details (e.g. "Selfie is blurry"). The user gets a notification and is allowed to resubmit.

### Step 3: Equipment Listing & Gallery
An approved owner lists their gear.
*   They type details: brand, model, city, daily price, and a refundable security deposit.
*   They upload up to 5 photos. The system processes formats (JPG/PNG/WEBP only) and creates a soft-delete listing.

### Step 4: Catalog Search & Booking Request
A verified renter browses the catalog.
*   They filter items by category (e.g. Drones) and city (e.g. Coimbatore).
*   They select dates (e.g. July 5th to July 10th) and click **Book Now**.
*   The backend validates that the renter isn't booking their own item, checks that the dates do not overlap with any accepted booking, calculates daily price times days, and creates a `PENDING` booking. The owner receives a notification.

### Step 5: Approval, Checkout & Escrow Payment
The owner accepts the booking.
*   The booking status changes to `ACCEPTED`.
*   The renter clicks **Pay Now** to open the checkout screen. The system displays a breakdown: rental amount, refundable deposit, and grand total.
*   The renter selects a mock payment method (Card, UPI, Wallet, Net Banking) and initiates a simulation.
*   Upon successful simulation, the payment is marked `SUCCESS`, a tax invoice is generated with a unique invoice number, and the booking is `CONFIRMED`.

### Step 6: Completion & Deposit Refund
The renter returns the gear.
*   The renter clicks **Complete Booking**, changing the status to `COMPLETED`.
*   The administrator logs into the payments dashboard and clicks **Refund Deposit**. The escrow is released, changing the transaction status to `REFUNDED`.

### Step 7: Ratings & Reputation
Both users build trust.
*   The renter rates the owner and leaves a review.
*   The owner rates the renter.
*   The backend automatically aggregates all stars to recalculate average profile ratings.
*   Admins retain delete permissions to clear offensive reviews.
