# Performance Optimizations & Scales

## 1. Introduction
This document outlines the performance optimizations applied in RentTech, including search indexes, lazy loading, pagination, and BigDecimal operations.

## 2. Why do we need it?
Analogy: Warehouse picking. Instead of a picker searching the entire warehouse floor (Full table scan), they use layout maps (Indexes) and cargo carts (Pagination) to select items fast.

## 3. Where is it located?
com.renttech.modules.equipment.repository.EquipmentRepository
com.renttech.modules.notification.service.NotificationService

## 4. Code Flow
Client request page -> Repository constructs LIMIT & OFFSET SQL -> Index filters matching rows -> returns Page wrapper to client.

## 5. Class-by-Class Explanation
EquipmentRepository: Handles indexed category search mappings.
NotificationService: Uses PageRequest parameters.

## 6. Method-by-Method Explanation
findActiveListings(): Executes filtered searches utilizing idx_equipment_search.
getUserNotifications(): Paginated notification fetcher.

## 7. Database Interaction
Restricts SELECT scopes using LIMIT/OFFSET statements. Avoids pulling large datasets into memory.

## 8. Request Example
GET /equipment/search?city=Coimbatore&page=0&size=10
Translates to SQL LIMIT 10 OFFSET 0.

## 9. Internal Execution
Database uses composite index (city, area, deleted) to bypass full table scans. BigDecimal scale calculations avoid rounding arithmetic overhead.

## 10. Common Bugs
Database timeout on large listings lists. Solution: Introduce database pagination.

## 11. Interview Questions
Q1: Why is database indexing important?
Answer: It reduces SQL search times from linear O(N) scans to fast O(log N) index tree lookups.
Q2: What is the advantage of using Pageable in Spring Data?
Answer: It enforces database-level pagination, preventing high memory utilization.

## 12. Summary
Key Takeaways: Database indexing, pagination, and lazy loading keep API response times minimal and prevent system load spikes.
