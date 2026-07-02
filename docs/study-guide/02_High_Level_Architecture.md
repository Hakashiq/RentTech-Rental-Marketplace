# High-Level Architecture

## 1. Introduction
This document explains the high-level architecture of RentTech, including client-server layers and clean separation of concerns.

## 2. Why do we need it?
Analogy: A restaurant. The customers (Frontend UI) request food from the waiter (Controller). The waiter takes it to the kitchen (Services), which grabs ingredients from the pantry (Repositories/DB) to prepare the meal. The customer never enters the kitchen.

## 3. Where is it located?
Backend layers in backend/src/main/java/com/renttech/modules/
Frontend views in frontend/src/pages/

## 4. Code Flow
React Browser UI -> Axios Client -> REST Controller -> Service Layer -> Repository Layer -> MySQL DB -> Repository -> Service -> Controller -> JSON Response -> React State -> UI Re-render.

## 5. Class-by-Class Explanation
Controllers: Boundary adapters handling HTTP mappings.
Services: Business rules orchestrators.
Repositories: Query execution ports.

## 6. Method-by-Method Explanation
controllers map endpoints; services execute validations; repositories interact with JPA database interfaces.

## 7. Database Interaction
Decoupled database. The tables are locked behind repositories and entities; no direct database query leaks to controllers.

## 8. Request Example
Example: GET /equipment
Returns: JSON array of active listings.

## 9. Internal Execution
Tomcat receives request, routes it to DispatcherServlet, parses authentication context, and executes transaction boundaries.

## 10. Common Bugs
Leaking entities directly to controllers instead of DTOs. Fixed by using mapper conversions.

## 11. Interview Questions
Q1: Explain Clean Architecture in RentTech.
Answer: Decouples core business logic from databases and frameworks, making components independent and testable.

## 12. Summary
Key Takeaways:decoupled multi-tier Clean Architecture structures code cleanly, protecting core logic from external API details.
