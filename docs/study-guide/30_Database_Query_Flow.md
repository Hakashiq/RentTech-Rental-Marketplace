# Database Query Flow

## 1. Introduction
This document details how Java JPQL queries translate into SQL statements, connection pools, and database index executions.

## 2. Why do we need it?
Analogy: A restaurant inventory clerk. Instead of opening every box to find tomatoes, the clerk checks a labeled inventory sheet (Indexes) and walks straight to the exact box (Indexed row).

## 3. Where is it located?
application-dev.yml (Hikari CP details)
com.renttech.modules.*.repository/

## 4. Code Flow
Repository call -> Hibernate Parser -> JPQL compilation -> Hikari Connection checkout -> SQL execution in MySQL -> Row mapper serialization -> Entity.

## 5. Class-by-Class Explanation
HikariDataSource: Standard JDBC connection pooling system.
EntityManager: Tracks instance changes during transaction scope.

## 6. Method-by-Method Explanation
Repository methods check index columns and join fetch child relationships to prevent N+1 select operations.

## 7. Database Interaction
Utilizes indexes: idx_equipment_search (city, area, deleted) and foreign keys mapping tables relations.

## 8. Request Example
SQL: SELECT * FROM equipments WHERE city='Coimbatore' AND area='Peelamedu' AND deleted=0

## 9. Internal Execution
HikariCP manages a pool of active connection sockets, avoiding database connection handshake overheads during high traffic loads.

## 10. Common Bugs
N+1 select query loops when loading lazy child objects. Solution: Implement JOIN FETCH or Entity Graphs.

## 11. Interview Questions
Q1: Explain what N+1 query problem is in JPA.
Answer: It occurs when loading parent entities executes 1 query, and then executing N additional queries to load children under each row.
Q2: What is HikariCP?
Answer: A lightweight, fast JDBC connection pooling framework used by default in Spring Boot.

## 12. Summary
Key Takeaways: Index usage, connection pooling, and eager join fetching keep database retrieval times under 15ms.
