# RentTech Placement Interview Preparation Guide

This guide compiles 25+ common interview questions, architectural challenges, and backend/frontend discussions based on the RentTech implementation to help you ace your technical rounds.

---

## 1. Architectural & Core Spring Boot Questions

### Q1: Why did you choose Clean Architecture for this project?
> **Answer**: Clean Architecture separates domain rules from frameworks. By structuring the code into Entities, Services, Repositories, and Controllers, the core logic is highly testable and completely independent of external databases, UI libraries, or API servers. If we decide to swap out MySQL for MongoDB, or change the React web app to a Flutter mobile app, the service layer remains completely untouched.

### Q2: What is the benefit of Feature-by-Package over Layer-by-Package?
> **Answer**: Grouping code by module (e.g. putting `BookingController`, `BookingService`, and `BookingRepository` in a single `booking` folder) increases cohesion. Developers working on a feature find all necessary files in one place, avoiding package hunting. It also makes the application easier to scale, as features can be plugged in or deprecated with minimal friction.

### Q3: How does Spring Boot's dependency injection work?
> **Answer**: Spring uses **Inversion of Control (IoC)**. Instead of manually creating instances using the `new` keyword, the Spring container instantiates, configures, and manages application beans. We use **Constructor Injection** (declaring dependencies in the class constructor), which is the recommended best practice as it makes components immutable, easy to test, and prevents null pointer issues.

---

## 2. Security & Session Questions

### Q4: Why did you choose stateless JWT authentication over session cookies?
> **Answer**: Stateless JWTs are ideal for scalable SaaS platforms. The server does not store session states in memory, saving database joins or RAM overhead. Instead, it checks the cryptographic signature of the token on each request. This makes it trivial to scale horizontally by adding more server instances behind a load balancer without syncing session stores.

### Q5: How did you protect endpoints against unauthorized role access?
> **Answer**: We defined security rules in a central `SecurityConfig` filter chain. For example, we restricted `/admin/**` endpoints to `ROLE_ADMIN`, and `/equipment` listing modifications to `ROLE_OWNER`. Additionally, we write the authenticated user's email to the `SecurityContextHolder` after JWT validation, allowing controllers to verify that users can only modify their own profiles (preventing IDOR vulnerabilities).

---

## 3. Database & Query Performance Questions

### Q6: How did you solve the N+1 query problem?
> **Answer**: The N+1 query problem occurs when Hibernate executes one query to fetch parent records, followed by N separate queries to load related child details (e.g. fetching 10 bookings, and then running 10 individual queries to fetch user profiles). We solved this by using **Entity Graphs** (`@EntityGraph(attributePaths = {"user", "equipment"})`) or JPQL `JOIN FETCH` queries, telling Hibernate to retrieve parent and child rows in a single SQL query.

### Q7: What is your indexing strategy for catalog searches?
> **Answer**: We added a composite database index on `category`, `city`, and `availability_status` in the `equipments` table. Because search requests regularly filter on all three columns, a composite index allows MySQL to find matching rows instantly in a single index scan, avoiding slow full-table scans.

---

## 4. Business Workflows & State Machine Questions

### Q8: How does your system prevent two users from booking the same gear on overlapping dates?
> **Answer**: We check for date conflicts using a specific SQL overlaps query: `New Start Date < Existing End Date` AND `New End Date > Existing Start Date` for all active accepted bookings. If the query returns any records, the request is rejected with a `409 Conflict` exception.

### Q9: Why is the security deposit refunded separately from the rental price?
> **Answer**: Deposits are escrow holds protecting owners against gear damage. Storing them in separate fields inside the `Payment` table allows us to process rental payouts instantly upon booking confirmation, while keeping deposit funds locked in the platform until the renter safely returns the gear and the booking is marked `COMPLETED`.
