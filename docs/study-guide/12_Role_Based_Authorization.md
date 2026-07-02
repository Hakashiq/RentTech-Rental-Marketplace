# Role-Based Authorization

## 1. Introduction
This document explains how RentTech restricts resource access to specific user roles (User, Owner, Admin).

## 2. Why do we need it?
Analogy: Employee badges. A cashier can scan items (User), a manager can void transactions (Owner), but only the bank manager can open the vault (Admin).

## 3. Where is it located?
SecurityConfig.java in com.renttech.security/
UserController.java and others

## 4. Code Flow
Incoming Request -> JwtAuthFilter extracts role -> populates GrantedAuthority -> Spring Security gates route (e.g. /admin/** checks for ROLE_ADMIN).

## 5. Class-by-Class Explanation
Role: Entity representing user authorities.
SecurityConfig: Defines URL permission mapping bounds.

## 6. Method-by-Method Explanation
hasAuthority(): Gates specific paths.
@AuthenticationPrincipal: Injects validated user identity into controller methods.

## 7. Database Interaction
Queries roles table and maps role name back to the user entity during registration and login.

## 8. Request Example
Endpoint: PUT /admin/kyc/1/approve
Requires: User must carry ROLE_ADMIN role claim.

## 9. Internal Execution
Spring Security matches the requested path with the user's GrantedAuthorities list. If absent, AccessDeniedException is thrown.

## 10. Common Bugs
Allowing unverified users to access owner endpoints. Solution: Apply role and KYC verification flags checks in controllers.

## 11. Interview Questions
Q1: What is the difference between Role and Authority in Spring Security?
Answer: Roles are high-level groupings (prefixed with ROLE_), while authorities are fine-grained permissions.

## 12. Summary
Key Takeaways: Role-based authorization gates critical admin and owner operations, preventing privilege escalation.
