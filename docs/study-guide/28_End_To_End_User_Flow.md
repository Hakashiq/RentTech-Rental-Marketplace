# End-to-End User Flow

## 1. Introduction
This document provides a detailed walkthrough of the renter and owner lifecycles from registration to completed reviews.

## 2. Why do we need it?
Analogy: Flight journey. You check in (KYC), list bags (listings), buy tickets (payment), fly (rental period), and leave flight feedback (reviews).

## 3. Where is it located?
docs/learning/Project_Walkthrough.md

## 4. Code Flow
Register User -> Upload KYC -> Wait Approval -> List Drone -> Search catalog -> Request dates -> Accept Request -> Process payment -> Hand over gear -> Return gear -> Complete reviews.

## 5. Class-by-Class Explanation
N/A - This document reviews modular interactions across auth, kyc, booking, payment, and review classes.

## 6. Method-by-Method Explanation
Coordinates createBooking, initiatePayment, uploadCheckInPhoto, completeBooking, and submitReview in chronological sequence.

## 7. Database Interaction
Saves, updates, and deletes rows across users, bookings, payments, and reviews tables sequentially.

## 8. Request Example
Detailed step-by-step transaction logs trace.

## 9. Internal Execution
Spring Boot services coordinate state transitions: Booking status updates -> Payment creation -> Notification dispatches -> Review unlocks.

## 10. Common Bugs
Performing actions out of order (e.g. paying before request is accepted). Solution: Enforce state checks in controllers.

## 11. Interview Questions
Q1: Walk through a complete booking transaction flow.
Answer: Renter creates request (PENDING) -> Owner accepts (ACCEPTED) -> Renter pays (CONFIRMED) -> Gear returned (COMPLETED) -> Escrow refunded.

## 12. Summary
Key Takeaways: E2E flows test the modular integration of RentTech's security, billing, and booking states.
