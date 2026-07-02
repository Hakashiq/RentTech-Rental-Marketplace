# Spring Security Configuration

## 1. Introduction
This guide explains how RentTech's central Spring Security configuration is set up to filter requests and protect API routes.

## 2. Why do we need it?
Analogy: A security guard standing at a building door. The guard checks badges (JWT), blocks unregistered guests from specific offices, and handles unauthorized entries gracefully.

## 3. Where is it located?
SecurityConfig.java in com.renttech.security/

## 4. Code Flow
HTTP call -> filter chain intercepts -> CORS configuration checking -> CSRF check -> JwtAuthFilter -> Authorization filter -> Endpoint processing.

## 5. Class-by-Class Explanation
SecurityConfig: Registers security rules and filter chains.
CorsConfigurationSource: Declares allowed origins and methods.

## 6. Method-by-Method Explanation
securityFilterChain(): Configures path matchers and registers filters.
corsConfigurationSource(): Maps CORS rules.

## 7. Database Interaction
Secures all tables by intercepting API write actions before they can execute database calls.

## 8. Request Example
Unsecured Path: /auth/login (Permitted)
Secured Path: /bookings (Requires Authentication)

## 9. Internal Execution
Tomcat delegates request handling to Spring's DelegatingFilterProxy. The chain processes JwtAuthFilter and delegates to UsernamePasswordAuthenticationFilter.

## 10. Common Bugs
Access denied issues due to wrong role string mapping (e.g. omitting 'ROLE_' prefix). Solution: Prefix all authority roles with 'ROLE_'.

## 11. Interview Questions
Q1: What is the Spring Security Filter Chain?
Answer: A sequence of filters that intercept incoming requests to enforce authentication, authorization, and CORS rules.

## 12. Summary
Key Takeaways: The filter chain intercepts and evaluates credentials, securing API endpoints from unauthorized actions.
