# RentTech Review & Ratings: Simple Explanation

Welcome! This guide explains how **Reviews and Ratings** work in RentTech in plain English. No programming experience required.

---

## 1. Why do Reviews & Ratings exist?

Trust is the single most important ingredient of a peer-to-peer marketplace. 

In RentTech, users are renting expensive gear (like ₹2,00,000 cinema cameras and drones) to people they have never met. 
* Renters need to know: *Is this owner trustworthy? Is the gear clean and functional?*
* Owners need to know: *Is this renter responsible? Will they return my gear on time and undamaged?*

Reviews solve this problem by letting users leave honest feedback after a rental. Over time, high-performing users build a solid reputation, making others more willing to rent from or to them.

---

## 2. The Double-Review Workflow (No Spoilers)

To prevent users from leaving retaliatory reviews, RentTech uses a double-review workflow.

```mermaid
graph TD
    A[Accepted Booking] -->|Renter/Owner completes| B[COMPLETED Booking]
    B -->|Renter leaves review| C[Renter -> Owner Review]
    B -->|Owner leaves review| D[Owner -> Renter Review]
    C -->|Recalculate aggregates| E[Owner Reputation Profile]
    D -->|Recalculate aggregates| F[Renter Reputation Profile]
```

### The Rules of Feedback
* **Booking Completion Required**: You can only review once a rental is fully finished (`COMPLETED`). You cannot leave a review while a booking is still pending or just accepted.
* **Two Reviews per Booking**:
  1. The **Renter** can review the **Owner** (feedback on the gear's condition and the owner's hosting).
  2. The **Owner** can review the **Renter** (feedback on how the renter handled the equipment).
* **One-Way Block**: A user cannot review themselves, and they cannot submit duplicate reviews for the same booking.
* **No Adjustments**: Once submitted, a review is permanent. Users cannot edit or delete their reviews. This keeps ratings objective and prevents users from pressuring others to change their feedback.

---

## 3. Rating Aggregation (Recalculating Average Score)

Calculating average scores dynamically on every search request slows down database performance. Instead, RentTech uses **efficient rating storage**.

* Every user profile maintains two metrics:
  1. **Average Rating** (a decimal value between 1.0 and 5.0).
  2. **Total Reviews** count.
* When a new review is submitted for a user, the system automatically triggers a recalculation in the background and saves the final average directly to their profile.
* If a review contains inappropriate language, an administrator can remove it. When deleted, the user's average rating and total reviews are automatically adjusted back to reflect only the remaining reviews.

---

## 4. Real-World Example

### Scenario
1. **User A** rents a cinema drone to **User B**. 
2. The drone is returned safely, and **User A** marks the booking as `COMPLETED`.
3. **User B** (Renter) leaves a **5-star** review for **User A** (Owner): *"Great drone, batteries were fully charged!"*
   * **User A's profile updates**: Average rating goes from `0.0` to `5.0`. Total reviews becomes `1`.
4. **User A** (Owner) leaves a **4-star** review for **User B** (Renter): *"Returned drone on time, but left some dirt on the landing gear."*
   * **User B's profile updates**: Average rating goes from `0.0` to `4.0`. Total reviews becomes `1`.

---

## 5. Frequently Asked Interview Questions

### Q1: Why not calculate the average rating on every page load?
> **Answer**: Doing a `SELECT AVG(rating)...` query across thousands of reviews every time a catalog page loads puts immense load on the database. Storing the calculated average directly on the User table allows near-instant page loading with zero calculation overhead.

### Q2: Why are reviews locked after submission?
> **Answer**: This prevents "review blackmail" where a user threatens to edit their review to 1-star unless they get a partial refund. Locking reviews ensures that first impressions are captured honestly.

### Q3: How do we prevent fake reviews?
> **Answer**: By forcing reviews to link directly to a `COMPLETED` booking. You cannot buy fake reviews because you must execute and pay for a complete booking before the system unlocks feedback submission.
