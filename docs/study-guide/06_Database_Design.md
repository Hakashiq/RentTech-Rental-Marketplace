# Database Design

## 1. Introduction
This guide details the database tables, keys, cascades, indexes, and soft-delete behaviors in RentTech.

## 2. Why do we need it?
Analogy: Library filing system. If books are scattered without card catalogs (Indexes) or category sections (Tables), readers take hours to find a book. Design schemas map associations for fast indexing.

## 3. Where is it located?
Database configuration in application-dev.yml.
Schema details in docs/ERD.md.

## 4. Code Flow
Application starts -> DatabaseSchemaUpdater modifies ENUMs -> Hibernate validates schema -> JPA executes relational mappings.

## 5. Class-by-Class Explanation
User: Entity for users table.
Equipment: Entity for equipments table.
Booking: Entity for bookings table.

## 6. Method-by-Method Explanation
N/A - This document focuses on schema tables, index definitions, and soft delete rules.

## 7. Database Interaction
Defines relationships: USERS -1:N- EQUIPMENTS, EQUIPMENTS -1:N- BOOKINGS, BOOKINGS -1:1- PAYMENTS.

## 8. Request Example
Table: equipments
Fields: id, title, description, category, brand, model, daily_rental_price, security_deposit, city, area, availability_status, deleted

## 9. Internal Execution
Hibernate translates JPQL queries into optimized SQL. Composite index idx_equipment_search optimizes lookup times.

## 10. Common Bugs
Accidental hard delete wipes historical invoices. Solution: Use soft-delete flags (deleted = true).

## 11. Interview Questions
Q1: Why do we use BigDecimal for prices in RentTech?
Answer: Floats and doubles cause rounding errors. BigDecimal guarantees precision for currency calculations.

## 12. Summary
Key Takeaways: Relational structures paired with soft deletes and indexing guarantee transaction accuracy and fast lookup speeds.
