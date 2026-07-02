# End-to-End Admin Flow

## 1. Introduction
This guide details the administrative dashboard workflows, KYC reviews, payments auditing, and content moderation.

## 2. Why do we need it?
Analogy: Control tower. The admin monitors traffic, inspects passports (KYC approvals), unlocks gates (escrow refunds), and manages passenger behavior (review moderation).

## 3. Where is it located?
com.renttech.modules.admin/

## 4. Code Flow
User uploads documents -> Admin fetches queue -> Admin streams document bytes -> Admin clicks Approve/Reject -> User status updates.

## 5. Class-by-Class Explanation
AdminKYCController: Rest mapping panels for KYC.
AdminUserController: Handles user suspensions.
AdminReviewController: Deletes reviews.

## 6. Method-by-Method Explanation
approveKYC(): Sets user kyc_verified status.
refundDeposit(): Admin triggers deposit release.

## 7. Database Interaction
Updates users verification flag, kyc_verifications review status, and payments refund flags.

## 8. Request Example
GET /admin/kyc/pending
Returns: JSON array of users awaiting KYC reviews.

## 9. Internal Execution
Security config gates admin routes with hasAuthority('ROLE_ADMIN'). Stream endpoints copy secure file paths bytes to response output streams.

## 10. Common Bugs
Unauthorized users accessing admin dashboards. Solution: Secure routes with strict Spring Security authorities gating.

## 11. Interview Questions
Q1: How are admin paths secured?
Answer: We restrict all URL routes prefixed with /admin/** to users carrying ROLE_ADMIN authority in SecurityConfig.

## 12. Summary
Key Takeaways: Admin endpoints moderates files, KYC queues, user reviews, and escrow payments under admin permissions.
