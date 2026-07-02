# File Upload System

## 1. Introduction
This document explains how RentTech stores user uploads, listing images, and securely isolates government documents.

## 2. Why do we need it?
Analogy: A safety deposit box. Public photos (listings) are shown on storefronts (Public directory), but private ID cards (KYC documents) are locked in a vault (Secure directory) accessible only to security officers (Admins).

## 3. Where is it located?
com.renttech.modules.equipment.service.StorageService
com.renttech.modules.equipment.service.LocalStorageService

## 4. Code Flow
Multipart File -> LocalStorageService -> Directory resolution -> UUID renaming -> File copy -> Database path save.

## 5. Class-by-Class Explanation
LocalStorageService: Concrete implementation of StorageService storing files on local disk.
StorageService: File storage interface.

## 6. Method-by-Method Explanation
storeFile(): Resolves path partitions (public vs secure) and saves unique files.
deleteFile(): Deletes files from disk.

## 7. Database Interaction
Saves the file path string (e.g. uploads/secure-uploads/kyc/7/unique_id.jpg) in document path columns.

## 8. Request Example
Multipart Request: key='frontFile', value=binary_data
Saved Output: uploads/secure-uploads/kyc/7/unique_filename.jpg

## 9. Internal Execution
Creates file directories if missing. Applies unique UUID prefixes to prevent duplicate filename overrides.

## 10. Common Bugs
File path traversal vulnerabilities. Solution: Sanitize all file names and generate random unique names.

## 11. Interview Questions
Q1: How do you secure private user files (like KYC documents)?
Answer: We store them in a secure upload directory outside the static web root and stream them via authenticated controller routes.

## 12. Summary
Key Takeaways: File uploading uses UUIDs for file safety, partitioning uploads between public assets and secure repositories.
