# RentTech Authentication & Sessions: Simple Explanation

This guide explains how RentTech secures account registration, user logins, and requests in simple English.

---

## 1. What is Stateless Authentication?
Traditional web applications use **Session-based (Stateful)** authentication, where the server stores user login sessions in memory. However, this is hard to scale because if you run multiple servers, you must sync sessions across all of them.

RentTech uses **Token-based (Stateless)** authentication using **JWT (JSON Web Tokens)**:
*   The server *never* stores active user sessions in its memory.
*   Instead, after login, it hands a signed cryptographic pass (JWT) to the browser.
*   On every subsequent request, the browser sends this token, and the server validates it cryptographically in milliseconds.

---

## 2. The Login & Token Generation Flow

```mermaid
sequenceDiagram
    autonumber
    Renter->>Server: POST /auth/login (email, password)
    Server->>Server: Verifies credentials against DB hash
    Server->>Server: Encrypts Email & Role into JWT Token
    Server-->>Renter: Returns Token (eyJhbG...)
    Note over Renter: Browser stores Token in LocalStorage
```

1.  **Submit Credentials**: The user submits their email and password.
2.  **Password Hashing**: The server fetches the user record, hashes the input password, and compares it with the database hash (using BCrypt).
3.  **Token Signing**: If they match, the server generates a token containing:
    *   **Subject**: User's email.
    *   **Role**: User's authority (e.g. `ROLE_OWNER` or `ROLE_USER`).
    *   **Expiration**: Typically set to 24 hours.
    *   The server signs the token using a secret password hash key.
4.  **Token Return**: The token is returned to the user, and the browser saves it in local storage.

---

## 3. Securing Subsequent Requests

```mermaid
sequenceDiagram
    autonumber
    Renter->>Server: GET /bookings/my (Headers: Bearer eyJhbG...)
    Server->>Server: Intercepts call -> checks JWT signature
    Server->>Server: Extracts Email (Subject) and Role (Authority)
    Server->>Server: Authorizes user -> loads profile
    Server-->>Renter: Return bookings JSON
```

For every secured page, the browser attaches the JWT to the HTTP request headers:
`Authorization: Bearer <token_string>`

The server intercepts the request before it reaches the controller, parses the token, checks the signature, and automatically populates the user context.

---

## 4. Frequently Asked Questions

### Q1: What happens if a hacker steals a JWT?
> **Answer**: Because JWTs are stateless, they cannot be easily revoked before they expire. To mitigate this risk, RentTech sets a reasonable expiration window (24 hours). In production, we would also implement shorter-lived tokens paired with secure HTTPS cookies.

### Q2: Why do we use BCrypt for passwords?
> **Answer**: Storing plain-text passwords is a massive security risk. BCrypt is a secure, slow hashing algorithm that automatically adds a random salt to each password, protecting it from brute-force dictionary attacks.
