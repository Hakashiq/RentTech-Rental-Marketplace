# KYC — Know Your Customer (Simple Learning Guide)

This guide explains the **Manual Identity Verification (KYC)** module in RentTech. It is designed to help you understand the core concepts, business workflows, and security decisions without getting lost in technical code.

---

## 1. What is KYC?

**KYC** stands for **Know Your Customer**. 

It is a standard business process used to verify the identity of users. Before we allow a user to list expensive equipment on our platform, we require them to submit an official government identity document (like a Driver’s License, Passport, or Aadhaar card) along with a selfie. An administrator then manually reviews these documents to confirm the user is a real, trustworthy person.

---

## 2. Why does RentTech need KYC?

RentTech is a peer-to-peer rental marketplace. This means everyday users rent their own high-value items (like cinema cameras, laptops, or drones) to strangers.

*   **Trust for Owners:** If you own a $2,000 camera, you would not hand it to a stranger if you didn't know who they really were. KYC gives owners peace of mind that the renter's real identity is verified and stored in our database.
*   **Safety for Renters:** Verified listings prevent scammers from creating fake equipment listings to steal security deposits.
*   **Prevention of Fraud:** If an item is stolen or damaged, the platform has legal proof of the user's real identity, making it easier to resolve disputes.

---

## 3. Real-Life Example: The Story of Alice and Bob

Let’s look at a simple story to see how this works:

1.  **Alice** has a professional drone that she wants to rent out for extra income. She posts it on RentTech.
2.  **Bob** is a student who needs a drone for a weekend video project. He signs up for RentTech.
3.  Because the drone is high-value, RentTech's rules prevent Bob from booking or listing items until he is verified.
4.  Bob goes to the verification page, types in his ID number, and uploads a photo of his ID card and a selfie.
5.  An admin named **Charlie** logs into the Admin Dashboard. Charlie reviews Bob's ID photo and matches it with Bob's selfie. Everything looks correct.
6.  Charlie clicks **Approve**.
7.  Bob is now verified! He can now book Alice's drone, and Alice feels safe because she knows the platform has verified Bob's identity.

---

## 4. The KYC Workflow Step-by-Step

Here is the exact journey of a user's verification status:

```
[ User Registers ]
        ↓
[ Uploads ID & Selfie ]  →  Status changes to PENDING
        ↓
[ Admin Reviews Request ]
        ↓
   ├── Approve  →  Status becomes APPROVED (User can now create listings/bookings)
   └── Reject   →  Status becomes REJECTED (User must resubmit with corrected files)
```

1.  **Submission:** The user uploads their documents. The request starts in a **PENDING** state.
2.  **Review:** The admin looks at the files.
3.  **Outcome:** The admin chooses to either **Approve** or **Reject** (with a reason, such as "Selfie is too blurry").
4.  **Access Granted/Denied:** If approved, the user gains access to listing/management features. If rejected, they must resubmit.

---

## 5. KYC Status Meanings

A user's KYC record will always be in one of three states:

### PENDING
*   **What it means:** The user has submitted their documents, and they are waiting in the admin queue.
*   **User Action:** The user cannot submit another request. They must wait. They cannot list equipment yet.
*   **Admin Action:** The admin can view the submission details and choose to approve or reject.

### APPROVED
*   **What it means:** The admin verified the documents. The user is now a trusted member.
*   **User Action:** The user can create listings, edit their equipment, and upload listing images. They cannot modify or resubmit their KYC.
*   **Admin Action:** The admin cannot change this status (it is finalized).

### REJECTED
*   **What it means:** The admin found an issue with the documents (e.g., incorrect ID number, fake name, or low-quality photo).
*   **User Action:** The user receives the rejection reason. They are allowed to make a new submission with corrected information.
*   **Admin Action:** The admin can view past rejections to verify history.

---

## 6. Why these Business Rules Exist

To keep the system clean and secure, we enforce strict rules. Here is why:

*   **Rule: Users cannot submit multiple requests while one is PENDING.**
    *   *Why?* It prevents users from spamming the admin review queue.
*   **Rule: Approved users cannot submit KYC again.**
    *   *Why?* Once a user is verified, there is no need to re-verify them unless they request a change. This prevents users from switching identity files to someone else's name after approval.
*   **Rule: Only APPROVED users can list equipment or upload images.**
    *   *Why?* This is our core safety shield. It blocks unverified or malicious users from listing phantom products.
*   **Rule: Only Admins can view other users' documents.**
    *   *Why?* Identity documents contain highly sensitive personal information. If anyone could view them, the website would be a security hazard.

---

## 7. Database Concepts (No SQL)

The system organizes identity verification details using three main entities:

1.  **User:** Represents the account (Full Name, Email, Password, Verification Flag).
2.  **KYC Verification:** Stores the submitted request details (Document Type, Number, Front/Back image paths, Selfie path, Status, Rejection Reason).
3.  **Admin Reviewer:** Represents the specific Admin User who approved or rejected the request, ensuring internal accountability.

*Relationship:* One **User** can submit multiple **KYC Verifications** over time (for example, if their first submission was rejected), but only **one** request can be active/pending at any given moment.

---

## 8. API Endpoints (The Communication Gates)

Here is how the frontend application communicates with the backend server for KYC:

*   `POST /kyc/submit`: The user calls this when they upload their documents for the first time.
*   `GET /kyc/my`: The user calls this to check their verification status (Pending, Approved, or Rejected) and view the admin's feedback.
*   `PUT /kyc/resubmit`: The user calls this to upload new documents if their previous attempt was rejected.
*   `GET /admin/kyc`: The admin calls this to see a list of all requests waiting in the queue.
*   `GET /admin/kyc/{id}`: The admin calls this to open a specific request and view the details.
*   `PUT /admin/kyc/{id}/approve`: The admin calls this to mark a request as approved.
*   `PUT /admin/kyc/{id}/reject`: The admin calls this to reject a request, submitting a mandatory message explaining why.
*   `GET /admin/kyc/{id}/files/{fileType}`: The admin calls this to safely stream the actual image/PDF files from the secure storage folder.

---

## 9. Backend Layers Simplified

When a user submits KYC, the request passes through four layers in our Spring Boot backend:

1.  **Controller (The Receptionist):** Receives the request, extracts the text and file payloads, and validates basic rules (e.g., checks if the files are empty or too large).
2.  **Service (The Manager):** Applies all the business rules. It checks if the user already has a pending request, determines if the files are in valid formats (JPG/PNG/PDF), and saves the files to the disk.
3.  **Repository (The Filing Cabinet):** Executes database searches to find if a KYC record exists for the user, and inserts new records.
4.  **Database (The Storage Vault):** Permanently writes the record fields.

---

## 10. Security Explanation

*   **Secure Storage Partition:** Standard images (like camera photos) are stored in the public `uploads/` folder so anyone browsing the website can load them. KYC files, however, are stored in a separate directory named `secure-uploads/kyc/`. This folder is **not** exposed to the web.
*   **Authorized Streaming:** The only way to view a KYC file is to request it through the authenticated `/admin/kyc/{id}/files/{fileType}` endpoint. The server checks the caller's JWT token. If the caller is not an Admin or the owner of that document, the server blocks the request, returning a `403 Forbidden` error.

---

## 11. Interview Questions & Answers

### Q1: What is KYC?
**A:** KYC (Know Your Customer) is the process of verifying a user's real identity using government-issued documents and selfies before unlocking core platform features.

### Q2: Why is KYC important in a peer-to-peer marketplace?
**A:** It builds trust. Equipment owners can rent out expensive gear knowing the platform has verified the real identity of the renter, reducing theft and fraud.

### Q3: Why do we use manual verification instead of automatic verification?
**A:** Manual verification is highly accurate. An admin can spot fake documents, mismatched names, or low-quality selfies that automated algorithms might miss.

### Q4: What problems does blocking duplicate pending requests prevent?
**A:** It prevents users from submitting multiple requests, which would clutter the admin review queue and waste system storage space.

### Q5: Why are KYC documents not stored in the public uploads folder?
**A:** Because they contain sensitive personal data (e.g., government IDs). Storing them publicly would expose users to identity theft.

### Q6: Can a user submit a KYC request if they have already been APPROVED?
**A:** No. Once approved, the request is finalized to prevent users from altering their verified identity.

### Q7: If a user is rejected, can they submit again?
**A:** Yes. The status changes to `REJECTED`, which allows the user to correct the issue and submit a new request.

### Q8: What happens to a user's equipment listings if their KYC is rejected?
**A:** They cannot create new listings, update existing listings, or upload images. Any listings they attempt to edit will be blocked.

### Q9: Who can access the admin dashboard endpoints?
**A:** Only users with the `ROLE_ADMIN` authority. Regular users or guest visitors will be blocked with `401 Unauthorized` or `403 Forbidden` responses.

### Q10: How could we improve this KYC system in the future?
**A:** We could integrate third-party identity verification APIs (like Stripe Identity or Onfido) to automatically scan IDs and perform facial matching, reducing admin workload.

---

## Summary
If you understand this guide, you should be able to explain the entire KYC workflow to another student without looking at the code. You know why the security measures are in place, how the statuses transition, and how the business rules protect the marketplace.
