# Review & Rating System

## 1. Introduction
This document explains how RentTech manages double-blind user reviews, rating calculations, and reputation aggregates.

## 2. Why do we need it?
Analogy: Secret ballot voting. Renters and owners submit reviews in closed envelopes. Envelopes only open (reviews release) when both have voted, preventing revenge ratings.

## 3. Where is it located?
com.renttech.modules.review/

## 4. Code Flow
User submits review -> Review saved -> Check if partner review exists -> If both exist, release reviews -> Recalculate average stars.

## 5. Class-by-Class Explanation
Review: Entity storing ratings.
ReviewService: Performs calculations and aggregate rating recalcs.
UserController: Receives aggregate ratings.

## 6. Method-by-Method Explanation
submitReview(): Saves rating, checks double-blind status.
recalculateUserAverageRating(): Runs AVG() SQL function.

## 7. Database Interaction
Inserts to reviews table. Updates users average_rating and total_reviews counts.

## 8. Request Example
POST /reviews
Body: { bookingId: 1, rating: 5, comment: 'Great gear!' }

## 9. Internal Execution
Review is saved with a pending state. If double-blind criteria is met, both review records are flagged as active. UserService updates profile cache aggregates.

## 10. Common Bugs
Review ratings calculation mismatch when a review is deleted. Solution: Trigger average ratings recalculation on delete events.

## 11. Interview Questions
Q1: What is a double-blind review system?
Answer: A feedback model where reviews remain hidden until both participants submit their ratings, protecting trust.

## 12. Summary
Key Takeaways: Double-blind rules preserve feedback honesty, recalculating rating stars on profiles dynamically.
