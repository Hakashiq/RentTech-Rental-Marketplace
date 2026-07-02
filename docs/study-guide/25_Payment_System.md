# Payment System & Security Deposits

## 1. Introduction
This document details how RentTech handles mock payments, refundable security deposits, and invoice generations.

## 2. Why do we need it?
Analogy: Escrow lockbox. Renters deposit rental fees and safety holds (Security deposit) in a secure box (Escrow). Rental fees pay the owner, and safety holds return to the renter post-rental.

## 3. Where is it located?
com.renttech.modules.payment/

## 4. Code Flow
Booking accepted -> Renter initiates POST /payments -> Mock process -> Success transitions booking to CONFIRMED -> tax invoice generated.

## 5. Class-by-Class Explanation
Payment: Maps transaction fields.
PaymentStatus: Enum tracking states.
PaymentService: Handles checkout simulation outcomes.

## 6. Method-by-Method Explanation
initiatePayment(): Generates invoice numbers, sets PAYMENT_PENDING state.
refundDeposit(): Releases safety holds.

## 7. Database Interaction
Creates payment records. Transitions bookings status. Updates completed_at columns.

## 8. Request Example
POST /payments
Body: { bookingId: 1, paymentMethod: 'MOCK_UPI', simulateStatus: 'SUCCESS' }

## 9. Internal Execution
Transaction reference numbers are generated automatically (e.g. RTX-YYYYMMDD-XXXXXX). Escrows are unlocked by admins upon gear return.

## 10. Common Bugs
Letting users pay twice for the same booking. Solution: Reject checkout requests if a successful payment already exists.

## 11. Interview Questions
Q1: Why are security deposits stored separately from rental prices?
Answer: To allow instant owner payouts while keeping deposit holds locked in escrow until the gear is returned undamaged.

## 12. Summary
Key Takeaways: Independent payment records process simulated escrows, generating invoices and managing deposit returns.
