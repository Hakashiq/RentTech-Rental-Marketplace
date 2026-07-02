# Security Concepts & IDOR Protection

## 1. Introduction
This guide explains the core security measures implemented in RentTech: BCrypt hashing, JWT signatures, CORS, CSRF, and IDOR protection.

## 2. Why do we need it?
Analogy: Secure apartment building. You need key card validation (JWT), visitor logging (CORS), and verification that you can only unlock your own apartment room, not a neighbor's (IDOR protection).

## 3. Where is it located?
SecurityConfig.java (Filter Chain rules)
com.renttech.modules.booking.service.BookingService (IDOR Checks)
com.renttech.modules.equipment.service.EquipmentService (Owner Checks)

## 4. Code Flow
Request arrives -> JWT validation -> Extract email -> Run controller -> Fetch entity -> Assert logged in user email matches owner/renter email on entity (IDOR block) -> Proceed.

## 5. Class-by-Class Explanation
JwtAuthFilter: Authenticates JWT token credentials.
SecurityConfig: Defines CORS mapping and path authorizations.

## 6. Method-by-Method Explanation
validateBookingOwnership(): Injects principal credentials and asserts that only the booking renter or owner is allowed access.

## 7. Database Interaction
Guards all database operations (inserts, updates, deletes) by validating session claims before saving transactions.

## 8. Request Example
Request: GET /bookings/5 (JWT: User A)
Entity: Booking 5 belongs to User B
Response: 403 Forbidden (Blocked by IDOR checks).

## 9. Internal Execution
Spring Security injects user context into SecurityContextHolder. In services, we assert that principalEmail.equals(booking.getRenter().getEmail()) to prevent IDOR attacks.

## 10. Common Bugs
IDOR leaks due to trusting primary keys sent by client without owner context check. Solution: Always validate principal authority.

## 11. Interview Questions
Q1: What is IDOR?
Answer: Insecure Direct Object Reference occurs when a user accesses or modifies another user's database records by changing primary keys in requests.
Q2: How does RentTech block IDOR attacks?
Answer: By validating the logged-in principal's email directly against the entity's owner or renter field before performing any database action.

## 12. Summary
Key Takeaways: Dynamic owner validations, signature checks, and route gating shield database records from unauthorized access.
