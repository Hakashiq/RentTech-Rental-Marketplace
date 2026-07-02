# Frontend Architecture

## 1. Introduction
This document details the React single-page application structure, state coordination, and Stitch design integration.

## 2. Why do we need it?
Analogy: A car dashboard. The driver sees speed meters and toggles (UI components). The dashboard maps dials to engine sensors (API Axios client) dynamically without changing the physical dashboard.

## 3. Where is it located?
frontend/src/
Pages in pages/
Global client in api/client.js

## 4. Code Flow
User Action -> React Event Handler -> API Client Axios Request -> Token interceptor -> Server API -> React State Update -> Virtual DOM redraw.

## 5. Class-by-Class Explanation
App.jsx: Declares router routing paths.
client.js: Handles Axios instance configurations and JWT token injections.
AuthContext.jsx: Manages login sessions globally.

## 6. Method-by-Method Explanation
client.interceptors.request.use(): Attaches JWT tokens to request headers automatically.

## 7. Database Interaction
N/A - Client only interacts with database indirectly through REST JSON API endpoints.

## 8. Request Example
N/A

## 9. Internal Execution
React Router intercepts navigation. Page views are loaded dynamically. Axios intercepts responses to redirect on 401.

## 10. Common Bugs
State sync mismatch when reloading pages. Fix by backing up state in localStorage.

## 11. Interview Questions
Q1: Explain the purpose of Axios Request Interceptors in RentTech.
Answer: They automatically attach the local storage JWT token to the Authorization header of every API call.

## 12. Summary
Key Takeaways: React Router and Axios interceptors provide instant, secure page transitions without white screen flashes.
