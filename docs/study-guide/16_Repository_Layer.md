# Repository Layer

## 1. Introduction
This document explains the repository layer in RentTech, focusing on Spring Data JPA and custom JPQL queries.

## 2. Why do we need it?
Analogy: A librarian. Instead of searching through every bookshelf yourself, you ask the librarian (Repository) for a specific book, and they retrieve it instantly.

## 3. Where is it located?
com.renttech.modules.*.repository/

## 4. Code Flow
Service Class -> Repository Method -> Spring Data JPA -> SQL Query -> Database Server -> Entity Instance.

## 5. Class-by-Class Explanation
BookingRepository: Handles booking persistence.
EquipmentRepository: Handles active/soft-deleted catalog lookups.

## 6. Method-by-Method Explanation
findOverlappingAcceptedBookings(): Custom JPQL overlap checker.
findActiveById(): Retrieves active listings (excluding soft-deleted ones).

## 7. Database Interaction
Generates SELECT, INSERT, UPDATE, and DELETE queries automatically, matching repository mappings.

## 8. Request Example
JPQL: SELECT b FROM Booking b WHERE b.equipment.id = :eqId AND b.startDate < :end AND b.endDate > :start

## 9. Internal Execution
Spring creates proxy implementations of repository interfaces on startup, translating method signatures into SQL execution steps.

## 10. Common Bugs
N+1 query issue when retrieving child relationships. Solution: Use Entity Graphs or JOIN FETCH.

## 11. Interview Questions
Q1: Explain Spring Data JPA method name query derivation.
Answer: Spring parses method names (e.g. findByEmail) and generates corresponding SQL query structures automatically.

## 12. Summary
Key Takeaways: Repositories abstract SQL database lookups, providing clean Java method execution portals.
