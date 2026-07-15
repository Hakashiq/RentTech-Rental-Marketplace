# Public User Flow & KYC Gating

## Overview
This document explains the public marketplace user experience in RentTech and the identity verification (KYC) gating model. 

---

## 1. Guest Browsing Flow

Visitors (unauthenticated guests) can freely access the platform's core marketplace screens without logging in:
* **Landing Home Page (`/`)**: Hosts introductory slides, hero sections, featured tech items, categorizations, "how it works" guidelines, and frequently asked questions.
* **Browse Directory (`/browse`)**: Offers the searchable catalog listing grid with sorting controls and category/location filters.
* **Equipment Detail Cards (`/equipment/:id`)**: Displays complete listing specifications, image slideshows, owner details (limited to average rating/name), and user feedback reviews.
* **Static Info Sheets**: Access to standard company About (`/about`), FAQ (`/faq`), and Contact (`/contact`) pages.

---

## 2. Authentication & KYC Gating Model

While browsing is open to the public, the platform segregates actions into three security tiers:

| Action | Guest (Anonymous) | Authenticated (Unverified) | KYC Approved (Verified) |
| :--- | :---: | :---: | :---: |
| **Browse catalog/search** | ✅ | ✅ | ✅ |
| **View reviews/FAQ** | ✅ | ✅ | ✅ |
| **Submit KYC Documents** | ❌ (Redirects to Login) | ✅ | ✅ |
| **Update profile settings** | ❌ (Redirects to Login) | ✅ | ✅ |
| **Create Equipment Listing** | ❌ (Redirects to Login) | ❌ (Blocked + Prompts KYC) | ✅ |
| **Start Owner Negotiation Chat** | ❌ (Redirects to Login) | ❌ (Blocked + Prompts KYC) | ✅ |
| **Request Rental Booking** | ❌ (Redirects to Login) | ❌ (Blocked + Prompts KYC) | ✅ |
| **Initiate Payments** | ❌ (Redirects to Login) | ❌ (Blocked + Prompts KYC) | ✅ |

### Guest to Auth Redirect
If a guest clicks **"Contact Owner"** or **"Book Now"**, they are immediately redirected to the Login page (`/login`) to establish their account.

### KYC Gating Modal
If an authenticated user with status `PENDING`, `REJECTED`, or `NONE` attempts to book, chat, pay, or publish gear:
1. **Frontend Gating**: A friendly modal pop-up is shown:
   > *"Identity verification is required before you can rent or list equipment. Complete your KYC verification to unlock marketplace features."*
   It includes a **"Complete KYC"** button that redirects the user to the KYC submission/status page.
2. **Backend Enforcement**: API endpoints for creating equipment, bookings, conversations, and payments check the user's `isKycVerified` property and throw an `UnauthorizedKYCAccessException` (403 Forbidden) if not verified.

---

## 3. Step-by-Step User Journey

1. **Discovery**: A guest lands on RentTech, browses lenses in Coimbatore, and clicks an item to view specs.
2. **Account Creation**: The guest wants to rent the lens. They click "Book Now" and are prompted to log in/register.
3. **KYC Submission**: After registering, they fill in their profile and upload their KYC document (e.g. Passport/ID) on the verification portal.
4. **Admin Approval**: An administrator reviews and approves their KYC verification status.
5. **Action Unlock**: The user can now start WebSocket chats with owners, book equipment listings, complete checkouts, and publish their own camera listings.
