# Backend Architecture

## 1. Introduction
This document details the backend layers of RentTech, focusing on Spring Boot, DTO mappings, and repositories.

## 2. Why do we need it?
Analogy: Assembly line. The controller receives the raw materials (requests), passes them to service workers (services) for inspection, who save completed parts in the warehouse (repositories/database). The office team (DTOs) packages the results.

## 3. Where is it located?
backend/src/main/java/com/renttech/

## 4. Code Flow
HTTP Request -> Controller -> DTO -> Mapper -> Service -> Entity -> Repository -> MySQL Table.

## 5. Class-by-Class Explanation
UserController: Manages user API routes.
UserService: Performs password comparison and rating updates.
UserRepository: Standard database interface.

## 6. Method-by-Method Explanation
Services validate; repositories run SQL; mappers translate entities to response DTOs.

## 7. Database Interaction
JPA coordinates database connections. Transactions are marked with @Transactional for auto rollback on errors.

## 8. Request Example
Request: GET /users/me
Response: { success: true, data: { id: 7, fullName: 'User Name', email: 'user@renttech.com' } }

## 9. Internal Execution
Beans are loaded into ApplicationContext. Dependency injection wires controllers with service instances automatically.

## 10. Common Bugs
Circular dependencies between service classes. Fix by decoupling logic or using intermediate classes.

## 11. Interview Questions
Q1: How do you handle database transactions in Spring Boot?
Answer: We annotate service methods with @Transactional. If an exception occurs, the database automatically rolls back.

## 12. Summary
Key Takeaways: Clean separation between controllers, services, and repositories guarantees testability and transactional safety.
