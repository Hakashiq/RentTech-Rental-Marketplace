# Entity Relationship Diagram (ERD) — RentTech

RentTech utilizes **MySQL** as its relational database. This document defines the database tables, schema models, constraints, and index optimization strategies.

---

## 1. ER Diagram (Mermaid)

```mermaid
erDiagram
    USER ||--o{ USER_ROLE : has
    ROLE ||--o{ USER_ROLE : grants
    USER ||--o{ LISTING : owns
    USER ||--o{ BOOKING : rents
    USER ||--o{ KYC_DOCUMENT : uploads
    USER ||--o{ NOTIFICATION : receives
    CATEGORY ||--o{ LISTING : classifies
    LISTING ||--o{ LISTING_ATTRIBUTE : describes
    LISTING ||--o{ BOOKING : receives
    BOOKING ||--o1 PAYMENT : requires
    BOOKING ||--o2 REVIEW : generates

    USER {
        bigint id PK
        varchar email UK
        varchar password
        varchar phone UK
        varchar first_name
        varchar last_name
        varchar verification_status
        timestamp created_at
        timestamp updated_at
    }

    ROLE {
        bigint id PK
        varchar name UK
    }

    USER_ROLE {
        bigint user_id FK
        bigint role_id FK
    }

    CATEGORY {
        bigint id PK
        varchar name UK
        varchar description
    }

    LISTING {
        bigint id PK
        bigint owner_id FK
        bigint category_id FK
        varchar title
        text description
        decimal day_rate
        decimal security_deposit
        varchar neighborhood
        varchar status
        timestamp created_at
    }

    LISTING_ATTRIBUTE {
        bigint id PK
        bigint listing_id FK
        varchar attribute_key
        varchar attribute_value
    }

    BOOKING {
        bigint id PK
        bigint listing_id FK
        bigint renter_id FK
        date start_date
        date end_date
        varchar status
        text handoff_checkin_photo
        text handoff_checkout_photo
        timestamp created_at
    }

    PAYMENT {
        bigint id PK
        bigint booking_id FK UK
        decimal amount
        decimal deposit_amount
        varchar transaction_reference UK
        varchar status
        timestamp created_at
    }

    REVIEW {
        bigint id PK
        bigint booking_id FK
        bigint reviewer_id FK
        bigint reviewee_id FK
        int rating
        text comment
        timestamp created_at
    }

    KYC_DOCUMENT {
        bigint id PK
        bigint user_id FK
        varchar document_type
        varchar document_url
        varchar selfie_url
        varchar status
        timestamp created_at
    }

    NOTIFICATION {
        bigint id PK
        bigint user_id FK
        varchar title
        text message
        boolean is_read
        timestamp created_at
    }
```

---

## 2. Relationships & Referential Integrity
*   `USER_ROLE`: Many-to-many relationship mapping roles to users.
*   `LISTING`: References `USER` (owner) with `ON DELETE RESTRICT` (cannot delete active user with listings) and `CATEGORY` with `ON DELETE RESTRICT`.
*   `LISTING_ATTRIBUTE`: References `LISTING` with `ON DELETE CASCADE` (deleting listing automatically purges metadata key-values).
*   `BOOKING`: References `LISTING` and `USER` (renter). If a user is deleted, active bookings must be resolved (RESTRICT constraints protect transaction logs).
*   `PAYMENT`: References `BOOKING` with a One-to-One unique constraint to ensure exactly one invoice record exists per checkout.
*   `REVIEW`: Enforces dual foreign keys pointing to `USER` (`reviewer_id` and `reviewee_id`) to track rating directions.

---

## 3. Database Indexing Strategy
To optimize search query speed (<200ms) and repository updates, we define the following index keys:

1.  **Foreign Key Indexes**:
    -   MySQL automatically indexes primary keys and unique keys, but we explicitly verify indexes on all foreign keys (`listings.owner_id`, `bookings.listing_id`, `bookings.renter_id`) to optimize database join speeds.
2.  **Proximity & Category Search Indexes**:
    -   `idx_listing_category_location`: Composite index on `category_id` and `neighborhood` columns, optimizing proximity-based browsing search.
3.  **Authentication Index**:
    -   `idx_user_email`: Index on `users.email` to speed up JWT load-user login requests.
