# Spring Security & JWT: Simple Explanation

This guide explains how Spring Security intercepts requests, parses JWT tokens, and authorizes user permissions in simple English.

---

## 1. What is Spring Security?
Spring Security is a framework that acts like a **Security Guard** standing in front of RentTech's backend server. Before any request (like "Create a listing" or "Approve KYC") reaches our controllers, it must pass through the security guard.

---

## 2. How the Filter Chain Works
Spring Security uses a series of **Filters** (called the Filter Chain). Think of it like passing through security at an airport:

```
[ Request from Client ]
          ↓
  [ CORS Filter ]          → Check if client's domain is allowed
          ↓
  [ JWT Filter ]           → Parse authorization headers and validate JWT
          ↓
  [ Authorization Filter ] → Verify if user's role has permission for this url
          ↓
  [ Controller Layer ]     → Execute business endpoint
```

1.  **CORS (Cross-Origin Resource Sharing)**: Checks if the request comes from an approved website (like `http://localhost:5173`). If a rogue site tries to send requests, CORS blocks it.
2.  **JWT Filter**:
    *   Looks at the request headers for `Authorization: Bearer <token>`.
    *   If no token exists, it ignores it (allowing public pages like gear browsing).
    *   If a token exists, it checks the cryptographic signature. If fake or expired, it throws a `401 Unauthorized` error.
3.  **Authentication Context**: If the token is valid, the security guard writes the user's email and role onto a secure note called the `SecurityContext`. This context is accessible throughout the request lifecycle.
4.  **Authorization Mapping**: The guard checks our URL permissions map:
    *   `/admin/**` URLs require `ROLE_ADMIN`.
    *   `/bookings/**` URLs require `ROLE_USER` or `ROLE_OWNER`.
    *   If the user's role matches, they are let through; otherwise, they get a `403 Forbidden` response.

---

## 3. Frequently Asked Questions

### Q1: What is the difference between 401 Unauthorized and 403 Forbidden?
*   **401 Unauthorized**: "I don't know who you are." (Missing or invalid token).
*   **403 Forbidden**: "I know who you are, but you don't have permission to do this." (A renter trying to access admin KYC panels).

### Q2: Why is stateless security fast?
> **Answer**: The server does not perform any database lookups to verify a token. It simply runs a fast mathematical signature check using a secret key. This allows the backend to handle high traffic volumes efficiently.
