# Secure KYC Storage

## 1. Compliance Requirements
Under national privacy frameworks (such as GDPR, CCPA, and RBI Guidelines for KYC/Aadhaar/selfie uploads), storing personal identity verification files inside public folders (e.g. static resource folders accessible over direct public HTTP urls) constitutes a high-priority severity data leak vulnerability.

---

## 2. Partitioned Storage Architecture
RentTech addresses this by isolating KYC uploads outside the public `/uploads/` root.

```
D:/Antigravity/renttech/backend/
├── uploads/                      <-- Publicly accessible via web servers
│   └── equipment/
└── secure-storage/               <-- Strictly blocked from web server routing
    └── kyc/
        └── {userId}/
            └── {UUID-filename}   <-- Random obfuscated name (e.g. 550e8400-e29b...)
```

### Key Security Protocols:
1. **Directory Partitioning**: The files are written under the local path `secure-storage/kyc/{userId}/` which is not mapped by Spring MVC's static resources handler or the frontend proxy.
2. **UUID File Obfuscation**: The uploaded file's original name (e.g., `my_id_card.png`) is replaced with a completely random `java.util.UUID` string (e.g., `8f7b561c-84d9-48fa-a9f2-89241b52bc5a.png`).
3. **Database Segregation**: The original user-submitted filename (e.g., `my_id_card.png`) is stored exclusively in the metadata columns of the database (`document_front_original_name`) and is never used to write the physical file path, neutralizing path-traversal attacks.

---

## 3. Secure Admin Document Streaming Endpoint
To allow administrators to review files without exposing them publicly, we implement a secure REST streaming gateway:

```
GET /kyc/admin/documents/{userId}/{filename}
```

### Authorization Handshake:
1. The endpoint is protected by JWT authentication check.
2. The service loads the admin's database record using the token's authenticated email and validates if `admin.getRole().getName() == "ROLE_ADMIN"`.
3. If not, it throws `AccessDeniedException` (HTTP 403 Forbidden).
4. If approved, it streams the binary file as an `org.springframework.core.io.UrlResource` directly in the HTTP response body with an `inline` content disposition. This allows immediate in-browser rendering on the admin console while preventing public access.
