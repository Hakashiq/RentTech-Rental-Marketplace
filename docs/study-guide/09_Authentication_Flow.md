# Authentication Flow

## 1. Introduction
This document details how RentTech handles user registration, password hashing, logins, and session validation.

## 2. Why do we need it?
Analogy: Entering a high-security lab. First time (Register), you submit ID and get a badge (JWT). Every day you return (Login), scan the badge (JWT validation), and enter specific rooms based on clearance (Role authorization).

## 3. Where is it located?
com.renttech.modules.auth/

## 4. Code Flow
User registers -> Password encoded by BCrypt -> User logs in -> Password matched -> JWT generated -> JWT returned -> Client stores JWT -> Sent in subsequent headers.

## 5. Class-by-Class Explanation
AuthController: Exposes register/login endpoints.
AuthService: Contains credentials verification logic.
PasswordEncoder: BCrypt bean hashes passwords safely.

## 6. Method-by-Method Explanation
register(): Checks duplicate emails, saves user.
login(): Validates credentials, returns JWT.

## 7. Database Interaction
Queries users table by email to fetch registration records and verify password hash.

## 8. Request Example
POST /auth/login
Body: { email: 'test@gmail.com', password: 'password' }
Returns: AuthResponse containing JWT token.

## 9. Internal Execution
AuthenticationManager compares hashes. JwtUtils signs the subject email and claims (Role) using HMAC256.

## 10. Common Bugs
Storing plain text passwords instead of hashes. Solution: Always apply passwordEncoder.encode() before saving user.

## 11. Interview Questions
Q1: Why is stateless authentication preferred for modern web apps?
Answer: It eliminates server-side session state, enabling easy horizontal scaling and high performance.

## 12. Summary
Key Takeaways: BCrypt hashes secure passwords, while cryptographically signed JWT tokens manage stateless user sessions.
