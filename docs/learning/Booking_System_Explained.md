# RentTech Booking System: Simple Explanation

This guide explains how RentTech manages rental bookings, handles states, and prevents double-booking in simple English.

---

## 1. The Booking Request Lifecycle
RentTech uses a structured state machine to manage the rental journey from request to safe return:

```mermaid
graph TD
    A[PENDING: Renter requests gear] -->|Owner rejects| B[REJECTED]
    A -->|Renter cancels| C[CANCELLED]
    A -->|Owner accepts| D[ACCEPTED: Ready to pay]
    D -->|Renter clicks Checkout| E[PAYMENT_PENDING]
    E -->|Payment fails| D
    E -->|Payment succeeds| F[CONFIRMED: Reserved]
    F -->|Renter completes rental| G[COMPLETED: Returned]
    G -->|Admin releases Escrow| H[Deposit Refunded]
```

*   **PENDING**: Renter requests dates; equipment is held but not finalized.
*   **ACCEPTED**: Owner approves; renter has a reserved window to make payment.
*   **PAYMENT_PENDING**: Renter is actively filling payment fields.
*   **CONFIRMED**: Payment succeeded. Dates are locked, and gear is ready to hand over.
*   **COMPLETED**: Renter returned equipment safely. Owner can rate renter, and deposit is ready to refund.

---

## 2. Overlapping Bookings & Double-Booking Prevention
One of the most critical challenges in a P2P rental platform is preventing two users from renting the same equipment on conflicting dates:

```
Accepted Booking:   [=== July 5 === to === July 10 ===]

Overlap Case 1:  [=== July 3 === to === July 6 ===] (Starts before, ends inside) - BLOCKED
Overlap Case 2:              [=== July 7 === to === July 12 ===] (Starts inside, ends after) - BLOCKED
Overlap Case 3:        [=== July 6 === to === July 9 ===] (Starts inside, ends inside) - BLOCKED
Overlap Case 4:  [=== July 2 === to === July 12 ===] (Encompasses completely) - BLOCKED
```

### How the Database Blocks Overlaps
When a new booking is requested, the system queries the database to see if there are any *already accepted* bookings for the same gear where:
`New Start Date < Existing End Date` **AND** `New End Date > Existing Start Date`

If this database search returns any rows, the server rejects the request with a **409 Conflict** error.

---

## 3. Frequently Asked Interview Questions

### Q1: Why are overlapping checks restricted only to ACCEPTED/CONFIRMED/COMPLETED bookings?
> **Answer**: We ignore bookings in `PENDING`, `REJECTED`, or `CANCELLED` statuses. Conflicting pending requests are allowed to pile up, but as soon as the owner accepts *one* of them, all other overlapping pending requests are automatically blocked from checkout.

### Q2: How do you handle timezones for rental start and end dates?
> **Answer**: We use LocalDate (`yyyy-MM-dd`) without timezones. This is ideal for equipment rentals because booking dates represent whole days relative to local shop handovers (e.g., "rent from July 5th morning to July 10th evening").
