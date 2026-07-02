# Entity Architecture

## 1. Introduction
This guide explains JPA/Hibernate database entities in RentTech, detailing schemas, tables, and audit timestamps.

## 2. Why do we need it?
Analogy: Blueprint drawings. The entity defines the fields and relationships of our database table rows, acting as the translator between Java objects and SQL tables.

## 3. Where is it located?
com.renttech.modules.*.entity/

## 4. Code Flow
Java Entity Instance -> Hibernate EntityManager -> SQL INSERT/UPDATE -> Database Row.

## 5. Class-by-Class Explanation
User: Maps to users database table.
Equipment: Maps to equipments table.
Booking: Maps to bookings table.

## 6. Method-by-Method Explanation
Getters and setters coordinate values; Builder classes provide fluent creation mapping constructors.

## 7. Database Interaction
JPA translates entity properties to SQL columns. Audit fields (@CreationTimestamp, @UpdateTimestamp) populate automatically.

## 8. Request Example
Entity Mapping: @Table(name = 'bookings') with @Id @GeneratedValue(strategy = GenerationType.IDENTITY) mappings.

## 9. Internal Execution
Hibernate manages entity instances inside the Persistence Context. Changes to managed entities are flushed to the database automatically.

## 10. Common Bugs
Lombok builder conflicts with default constructors. Solution: Always define both default and all-args constructors.

## 11. Interview Questions
Q1: What is @CreationTimestamp?
Answer: A Hibernate annotation that automatically sets the current date-time when a row is first inserted.

## 12. Summary
Key Takeaways: JPA entities define the database tables and columns structure, simplifying SQL database operations.
