# KYC Identity Verification System

## 1. Introduction
This document details how RentTech handles government ID submissions, file streaming, and administrator moderation controls.

## 2. Why do we need it?
Analogy: A nightclub entrance. Bouncers (Admins) check physical IDs (KYC uploads) and selfies side-by-side to verify match before letting anyone enter.

## 3. Where is it located?
com.renttech.modules.kyc/
com.renttech.modules.admin/

## 4. Code Flow
User uploads documents -> KYCService saves documents and sets status to PENDING -> Admin fetches queue -> Admin clicks Approve/Reject -> Status updates.

## 5. Class-by-Class Explanation
KYCVerification: Database entity storing document paths.
AdminKYCController: Rest endpoints for admins to approve/reject and stream images.
KYCService: Handles validations and file storage directories.

## 6. Method-by-Method Explanation
submitKYC(): Validates file types and sizes, saves documents.
approveKYC(): Sets user kycVerified flag to true and triggers approvals notifications.

## 7. Database Interaction
Modifies kyc_verifications and users tables, updating user KYC verification flag.

## 8. Request Example
Request: POST /kyc/submit (Multipart body)
Response: { success: true, message: 'KYC submitted successfully', data: { status: 'PENDING' } }

## 9. Internal Execution
Uploaded files are placed in secure folder directory D:/Antigravity/renttech/backend/uploads/secure-uploads/kyc/{userId}/. Stream endpoints check admin role auth before copying bytes to HttpServletResponse output stream.

## 10. Common Bugs
Document file leaks due to public static access. Solution: Always keep document path out of static assets directory.

## 11. Interview Questions
Q1: Why is document streaming restricted to admins?
Answer: To protect sensitive personal data and comply with data privacy regulations.
Q2: What happens when a KYC application is rejected?
Answer: The verification status is set to REJECTED, an explanation is saved, and the user is notified so they can resubmit.

## 12. Summary
Key Takeaways: Private document uploads are isolated from public web folders and audited side-by-side by administrators.
