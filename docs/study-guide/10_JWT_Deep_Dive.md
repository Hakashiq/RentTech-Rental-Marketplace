# JWT Deep Dive

## 1. Introduction
This document provides a deep dive into JSON Web Tokens (JWT) inside RentTech, detailing their structure, generation, and validation.

## 2. Why do we need it?
Analogy: A passport. The passport contains your details (Payload) and is stamped by the government (Signature). Border security (Server) checks the stamp dynamically to verify it is authentic without calling the home country.

## 3. Where is it located?
JwtUtils.java in com.renttech.security/
JwtAuthFilter.java in com.renttech.security/

## 4. Code Flow
Client request -> JwtAuthFilter intercepts -> parseJwt extracts string -> validateToken checks signature -> extractEmail -> build Authentication -> Set SecurityContext -> Controller layer.

## 5. Class-by-Class Explanation
JwtUtils: Helper utility class that generates, parses, and validates JWT strings.
JwtAuthFilter: OncePerRequestFilter that intercepts calls to populate security context.

## 6. Method-by-Method Explanation
generateToken(): Signs claims using HMAC256.
validateToken(): Verifies signature and check token expiration.

## 7. Database Interaction
N/A - JWTs are verified cryptographically in memory without database queries, keeping the operations highly performant.

## 8. Request Example
JWT Structure: Header.Payload.Signature
Example payload claims: { 'sub': 'user@gmail.com', 'role': 'ROLE_USER', 'iat': 17829875, 'exp': 17830739 }

## 9. Internal Execution
Signature is validated using HMAC256 algorithm with a secret key. Expired token triggers ExpiredJwtException, which gets caught to block unauthorized users.

## 10. Common Bugs
Weak secret keys that are easy to crack. Solution: Use a cryptographically secure 256-bit signing key.

## 11. Interview Questions
Q1: What are the three parts of a JWT?
Answer: Header (algorithm), Payload (claims), and Signature (verification block).
Q2: How is a JWT validated?
Answer: The server validates the cryptographic signature against the secret key and verifies the expiration timestamp.

## 12. Summary
Key Takeaways: JWTs contain Header, Payload, and Signature, enabling secure, stateless authentication in RentTech.
