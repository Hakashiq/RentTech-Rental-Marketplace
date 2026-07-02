# Project Folder Structure

## 1. Introduction
This guide maps out every folder and file in RentTech, detailing why they are placed where they are.

## 2. Why do we need it?
Analogy: A supermarket. Groceries, toiletries, and fresh vegetables are sorted into specific aisles. If items are placed randomly, it is impossible to find what you need. A clean project folder layout ensures developers locate files instantly.

## 3. Where is it located?
Folder roots: backend/ and frontend/.

## 4. Code Flow
Code is organized by feature packages (Feature-by-Package) rather than layering (Layer-by-Package). All files for 'booking' reside in com.renttech.modules.booking/.

## 5. Class-by-Class Explanation
modules/booking/: Contains all booking entities, controllers, DTOs, and services.
modules/payment/: Houses escrow, invoices, and transaction logics.
frontend/src/api/: Contains HTTP Axios request client wrappers.

## 6. Method-by-Method Explanation
N/A - This document explains structural folders and modules directory placements.

## 7. Database Interaction
Matches the package feature modules. Each database table corresponds directly to a com.renttech.modules.*.entity class.

## 8. Request Example
N/A

## 9. Internal Execution
Spring Boot scans package roots recursively starting from com.renttech. Modules are registered as bean contexts during component scans.

## 10. Common Bugs
Placing files in wrong package folders, causing ClassNotFound or compile errors. Debug by following module boundary definitions.

## 11. Interview Questions
Q1: What is the advantage of Feature-by-Package over Layer-by-Package?
Answer: It increases cohesion, isolates features, and makes modular updates or deprecations clean and simple.

## 12. Summary
Key Takeaways: RentTech organizes backend by feature-packages and frontend by routes and pages, reducing folder hunting.
