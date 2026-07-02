# Service Layer

## 1. Introduction
This document details the service layer, explaining how business rules and transactional boundaries are isolated.

## 2. Why do we need it?
Analogy: Bank manager. The manager checks your balance, calculates loans, verifies your ID, and runs validations before telling the teller (Repository) to hand over cash.

## 3. Where is it located?
com.renttech.modules.*.service/

## 4. Code Flow
Controller -> Service Method -> Business Validations -> Repository Fetch -> Entity update -> Repository Save -> Controller.

## 5. Class-by-Class Explanation
BookingService: Validates dates and updates booking states.
PaymentService: Handles mock checkout states.

## 6. Method-by-Method Explanation
createBooking(): Validates dates, calculates price, triggers owner notifications.

## 7. Database Interaction
Manages transactional boundaries. Serves as the gateway for all database write operations.

## 8. Request Example
Calculates: Rental Duration (days) * Daily Price = Total Booking Payout.

## 9. Internal Execution
Spring wraps @Transactional service methods in a proxy, starting a database transaction and committing/rolling back automatically.

## 10. Common Bugs
Executing heavy computations inside repository queries instead of service logic. Solution: Keep SQL queries simple, services coordinate.

## 11. Interview Questions
Q1: Why is the Service Layer separated from Controllers?
Answer: To keep business logic decoupled from API endpoints, facilitating testing and logic reuse.

## 12. Summary
Key Takeaways: Service layers house validations, state machines, and calculations inside transaction bounds.
