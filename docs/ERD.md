# Entity Relationship Diagram (ERD) — RentTech

RentTech utilizes **MySQL** as its relational database. This document defines the database tables, schema models, constraints, and index optimization strategies.

---

## 1. ER Diagram (Mermaid)

```mermaid
erDiagram
    USER }o--|| ROLE : has
    USER ||--o{ EQUIPMENT : owns
    USER ||--o{ BOOKING : rents
    USER ||--o{ KYC_VERIFICATION : submits
    USER ||--o{ KYC_VERIFICATION : reviews
    USER ||--o{ NOTIFICATION : receives
    EQUIPMENT ||--o{ BOOKING : receives
    EQUIPMENT ||--o{ EQUIPMENT_IMAGE : has
    BOOKING ||--o1 PAYMENT : requires
    BOOKING ||--o2 REVIEW : generates

    USER {
        bigint id PK
        varchar email UK
        varchar password
        varchar full_name
        bigint role_id FK
        boolean kyc_verified
        double average_rating
        int total_reviews
        timestamp created_at
        timestamp updated_at
    }

    ROLE {
        bigint id PK
        varchar name UK
    }

    EQUIPMENT {
        bigint id PK
        bigint owner_id FK
        varchar title
        text description
        varchar category
        varchar brand
        varchar model
        varchar equipment_condition
        decimal daily_rental_price
        decimal security_deposit
        varchar availability_status
        varchar city
        varchar area
        boolean deleted
        timestamp created_at
        timestamp updated_at
    }

    EQUIPMENT_IMAGE {
        bigint id PK
        bigint equipment_id FK
        varchar file_name
        varchar original_file_name
        varchar content_type
        varchar file_path
        bigint file_size
        timestamp uploaded_at
    }

    BOOKING {
        bigint id PK
        bigint equipment_id FK
        bigint renter_id FK
        bigint owner_id FK
        date start_date
        date end_date
        decimal total_price
        varchar booking_status
        timestamp created_at
        timestamp updated_at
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

    KYC_VERIFICATION {
        bigint id PK
        bigint user_id FK
        varchar document_type
        varchar document_number
        varchar document_front_path
        varchar document_back_path
        varchar selfie_path
        varchar status
        varchar rejection_reason
        timestamp submitted_at
        timestamp reviewed_at
        bigint reviewed_by_id FK
    }

    NOTIFICATION {
        bigint id PK
        bigint recipient_id FK
        varchar title
        varchar message
        varchar notification_type
        boolean is_read
        timestamp created_at
    }

    PAYMENT {
        bigint id PK
        bigint booking_id FK
        bigint payer_id FK
        decimal amount
        decimal security_deposit
        varchar payment_status
        varchar payment_method
        varchar transaction_reference UK
        varchar invoice_number UK
        timestamp created_at
        timestamp completed_at
    }
```

---

## 2. Relationships & Referential Integrity
*   `ROLE`: Many-to-One relationship mapping users to their specific system role.
*   `EQUIPMENT`: References `USER` (owner) with `ON DELETE RESTRICT` (cannot delete active user with equipment listings). Implements soft delete.
*   `EQUIPMENT_IMAGE`: References `EQUIPMENT` with `ON DELETE CASCADE` (deleting an equipment listing removes its image records).
*   `BOOKING`: References `EQUIPMENT` and `USER` (renter). 
*   `PAYMENT`: References `BOOKING` with a One-to-One unique constraint.
*   `REVIEW`: Enforces dual foreign keys pointing to `USER`.

---

## 3. Database Indexing Strategy
To optimize search query speed (<200ms) and repository updates, we define the following index keys:

1.  **Foreign Key Indexes**:
    -   MySQL automatically indexes primary keys and unique keys, but we verify indexes on all foreign keys (`equipments.owner_id`, `users.role_id`).
2.  **Proximity & Category Search Indexes**:
    -   `idx_equipment_search`: Composite index on `category`, `city`, and `availability_status` columns, optimizing database search speed.
3.  **Authentication Index**:
    -   `idx_user_email`: Index on `users.email` to speed up authentication requests.
4.  **Reviews Lookup Indexes**:
    -   `idx_review_reviewee`: Index on `reviews.reviewee_id` to speed up profile reputation queries.
    -   `idx_review_equipment`: Composite index on `reviews.booking_id` and `reviews.reviewer_id` to speed up listings queries and duplicate prevention checks.
5.  **Notifications Composite Index**:
    -   `idx_notification_recipient_read_created`: Composite index on `recipient_id`, `is_read`, and `created_at` fields, optimizing unread count checks and newest-first paginated list queries.
6.  **Payments Lookup Indexes**:
    -   `idx_payment_booking`: Index on `payments.booking_id` to speed up booking billing status checks.
    -   `idx_payment_payer`: Index on `payments.payer_id` to speed up renter history retrievals.
    -   `idx_payment_status`: Index on `payments.payment_status` to optimize administration reports.
    -   `idx_payment_ref`: Unique index on `payments.transaction_reference` to protect transaction resolution lookups.
