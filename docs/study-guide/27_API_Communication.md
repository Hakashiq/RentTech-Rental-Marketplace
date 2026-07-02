# API Communication & Axios Interceptors

## 1. Introduction
This document details how the React frontend client communicates with Spring Boot APIs via Axios, headers, and error interceptors.

## 2. Why do we need it?
Analogy: A delivery courier. Every time the frontend orders data, the courier (Axios) adds your security passport (JWT) to the package and handles returned delivery errors (401 redirects).

## 3. Where is it located?
frontend/src/api/client.js

## 4. Code Flow
React axios call -> request interceptor -> attach Authorization header -> server processing -> response interceptor -> error check (401 triggers redirect) -> component state update.

## 5. Class-by-Class Explanation
client.js: Custom Axios client configuration.
AuthContext: Syncs local storage JWT token state.

## 6. Method-by-Method Explanation
client.interceptors.request.use(): Injects bearer credentials.
client.interceptors.response.use(): Checks HTTP statuses.

## 7. Database Interaction
Coordinates all client data updates (Listings, Bookings, KYC document approvals) with REST controllers.

## 8. Request Example
Axios Call: client.get('/users/me')
Includes Header: Authorization: Bearer eyJhbG...

## 9. Internal Execution
Vite environment variables set backend URL base. Request intercepts append tokens dynamically. 401 triggers login redirects.

## 10. Common Bugs
Failed token attachment on page refreshes. Solution: Always load JWT directly from localStorage inside interceptors.

## 11. Interview Questions
Q1: Why use Axios response interceptors?
Answer: To handle global error states (like 401 Unauthorized or 403 Forbidden) in a single location rather than duplicating checks in every component.

## 12. Summary
Key Takeaways: Axios interceptors automate authorization header injection and manage session expiration redirects globally.
