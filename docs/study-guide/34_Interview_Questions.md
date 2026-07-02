# Hiring Manager Placement Interview Prep

## 1. Introduction
This document compiles the top 15 placement interview questions, answers, and code-level explanations for RentTech.

## 2. Why do we need it?
To prepare for software engineering interviews, you must know how to explain your project's technical architecture, design patterns, and trade-offs clearly.

## 3. Where is it located?
N/A - This is a central study preparation catalog for placement interviews.

## 4. Code Flow
N/A - Review Q&A sheets to master backend, frontend, database, and security concepts.

## 5. Class-by-Class Explanation
Covers Spring Security filters, DTO validation, JPA relationship mapping, and React state.

## 6. Method-by-Method Explanation
Focuses on transaction boundaries, custom validation rules, and date overlap checking algorithms.

## 7. Database Interaction
Covers composite indexing, BigDecimal accuracy, soft deletions, and database normalization.

## 8. Request Example
N/A

## 9. Internal Execution
N/A

## 10. Common Bugs
N/A

## 11. Interview Questions
Q1: What design patterns are used in RentTech?
Answer: MVC, Repository Pattern, DTO Pattern, Builder Pattern, Singleton (for Spring Beans), and Filter Chain.
Q2: How does the application handle double-blind reviews?
Answer: Review entries are saved in a hidden status until both are submitted or the timeout expires, then they are released.
Q3: Explain how spring security validates user sessions.
Answer: Via JwtAuthFilter extracting JWT token, verifying signature, and populating SecurityContextHolder.
Q4: Why use BCrypt?
Answer: Because it uses a variable round work factor (salting), protecting passwords from brute-force and rainbow table attacks.
Q5: How does soft-delete work with cascading relationships?
Answer: Child records are ignored using custom JPQL status checks rather than executing database CASCADE deletes.
Q6: Explain the difference between JPQL and SQL.
Answer: JPQL queries Java entities and class attributes, whereas SQL queries database tables and columns directly.
Q7: What is the benefit of @RestControllerAdvice?
Answer: It allows central, global exception handling, returning consistent JSON responses across all endpoints.
Q8: How do you prevent SQL Injection in RentTech?
Answer: By utilizing Spring Data JPA, which uses Parameterized PreparedStatement bindings under the hood.
Q9: How are image paths saved?
Answer: Path strings are saved in tables (e.g. uploads/listings/file.jpg) while physical image files are saved on the disk.
Q10: What is CORS?
Answer: Cross-Origin Resource Sharing. Configured in SecurityConfig to allow frontend (port 5173) to communicate with API (port 8080).
Q11: Why is HikariCP the default connection pool?
Answer: It offers fast connection checkout times and low CPU overhead compared to older connection pools.
Q12: How are in-app notifications paginated?
Answer: Using Pageable parameter in repositories, which compiles into SQL LIMIT and OFFSET queries.
Q13: What happens on @Transactional rollback?
Answer: If a runtime exception occurs, the active database transaction is rolled back, preserving database integrity.
Q14: Explain Axios request interceptors.
Answer: Functions executed before request is sent, used to inject JWT tokens into headers automatically.
Q15: How does the app check for date overlaps?
Answer: Validates (NewStart < ExistingEnd) AND (NewEnd > ExistingStart) on accepted bookings for the equipment.

## 12. Summary
Key Takeaways: Practice these 15 questions to demonstrate strong full-stack engineering skills during placements.
