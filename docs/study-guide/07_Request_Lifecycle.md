# Request Lifecycle

## 1. Introduction
This document traces a request from a user clicking a button in React, through all backend layers, to the database and back.

## 2. Why do we need it?
Analogy: Mailing a letter. You drop it in a mailbox (UI/Axios). The postal truck routes it (Tomcat/Dispatcher), the inspector checks the signature (Security Filter), the recipient opens it (Controller/Service), takes files from cabinet (Repository/DB), and mails a reply back.

## 3. Where is it located?
N/A - This traces the global execution path across the entire project codebase.

## 4. Code Flow
User Click -> React Event -> Axios -> HTTP -> Tomcat -> FilterChain -> JwtAuthFilter -> DispatcherServlet -> UserController -> UserService -> UserRepository -> Hibernate -> MySQL -> Repository -> Service -> Controller -> JSON Response -> Axios -> React State -> UI.

## 5. Class-by-Class Explanation
DispatcherServlet: Core Spring Boot router mapping URLs to controllers.
SecurityContextHolder: Holds the security credentials during request processing.

## 6. Method-by-Method Explanation
doFilterInternal(): Intercepts incoming requests to validate JWT before controllers execute.

## 7. Database Interaction
Hibernate translates JPA repository calls to SQL, fetches rows, maps result sets to Java entities.

## 8. Request Example
Request: GET /bookings/my (Authorization: Bearer ey...)
Response: JSON list of bookings.

## 9. Internal Execution
Tomcat allocates thread from pool -> JwtAuthFilter populates context -> DispatcherServlet invokes handler -> Service executes transactional boundary -> Hibernate commits -> Thread returned.

## 10. Common Bugs
Request returns 401 because token header is missing. Solution: Check Axios interceptor configurations.

## 11. Interview Questions
Q1: Explain DispatcherServlet's role in the Spring Boot request lifecycle.
Answer: It acts as the front controller, routing requests to the appropriate handler/controller based on URL patterns.

## 12. Summary
Key Takeaways: Tracing the request lifecycle reveals how security, web layers, business logic, and databases bind together.
