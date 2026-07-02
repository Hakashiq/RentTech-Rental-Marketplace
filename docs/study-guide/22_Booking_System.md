# Booking System & Overlap Detection

## 1. Introduction
This document details how RentTech manages rental bookings, calendar availability, and prevents double-booking overlaps.

## 2. Why do we need it?
Analogy: Hotel rooms. If a guest books Room 101 from July 5 to 10, the hotel cannot sell that same room to another guest for July 8 to 12. Bookings must check date availability before checkout.

## 3. Where is it located?
com.renttech.modules.booking/

## 4. Code Flow
Renter requests booking -> check overlaps in DB -> save PENDING -> Owner accepts -> Booking status ACCEPTED -> Renter pays -> Booking CONFIRMED -> Booking COMPLETED.

## 5. Class-by-Class Explanation
Booking: Main database entity.
BookingStatus: Enum representing states.
BookingService: Calculates totals and validates date constraints.

## 6. Method-by-Method Explanation
createBooking(): Asserts dates, pricing, and overlap safety.
findOverlappingAcceptedBookings(): Returns conflicts.

## 7. Database Interaction
Checks overlap boundaries: New Start < Existing End AND New End > Existing Start on active accepted bookings.

## 8. Request Example
BookingRequest: { equipmentId: 5, startDate: '2026-07-05', endDate: '2026-07-10' }

## 9. Internal Execution
Hibernate runs select overlaps query. ChronoUnit.DAYS.between calculates nights duration times daily rental rate for price calculation.

## 10. Common Bugs
Booking date range overlaps because check includes cancelled bookings. Solution: Filter SQL checks to only include ACCEPTED/CONFIRMED/COMPLETED.

## 11. Interview Questions
Q1: Explain the date overlap detection algorithm.
Answer: We verify that (NewStartDate < ExistingEndDate) AND (NewEndDate > ExistingStartDate) is false for all active bookings.

## 12. Summary
Key Takeaways: Relational overlap validation at database boundaries protects listings from schedule conflicts.
