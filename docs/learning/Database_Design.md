# RentTech Database Design: Simple Explanation

This guide explains RentTech's database tables, references, soft deletion rules, and indexing designs in simple English.

---

## 1. Relational Database Concepts (MySQL)
RentTech uses MySQL to store information. MySQL is a **Relational Database**, meaning it stores data in structured tables (like Excel spreadsheets) that are linked together using **Relationships**.

---

## 2. Table-by-Table Overview

```mermaid
erDiagram
    ROLE ||--o{ USER : contains
    USER ||--o{ EQUIPMENT : owns
    EQUIPMENT ||--o{ EQUIPMENT_IMAGE : features
    USER ||--o{ BOOKING : requests
    EQUIPMENT ||--o{ BOOKING : reserved
    BOOKING ||--o1 PAYMENT : requires
    BOOKING ||--o{ REVIEW : references
```

*   **ROLES**: Defines security levels (`ROLE_USER`, `ROLE_OWNER`, `ROLE_ADMIN`).
*   **USERS**: Stores login email, hashed password, KYC verification flag, and calculated average ratings.
*   **EQUIPMENT**: Stores technology listing parameters (brand, model, category, daily rental price, area, and city).
*   **EQUIPMENT_IMAGES**: Stores file paths to listing gallery photos.
*   **KYC_VERIFICATIONS**: Tracks identity document submissions and rejection feedback.
*   **BOOKINGS**: Manages rental agreements, dates, prices, and status.
*   **PAYMENTS**: Holds escrow payments, invoices, and refund flags.
*   **REVIEWS**: Stores peer ratings and comments.
*   **NOTIFICATIONS**: Tracks in-app notification center alerts.

---

## 3. Key Design Decisions

### A. Soft Deletes vs. Hard Deletes
If an owner deletes their equipment listing, what happens to existing historical bookings for that gear?
*   If we did a **Hard Delete** (removing the row from database), all linked booking records would have broken reference keys or be deleted (Cascade Delete), causing audit errors.
*   Instead, RentTech uses **Soft Deletes**. We add a column called `deleted` (true/false). When an owner deletes a camera, we set `deleted = true`. The item is immediately hidden from the public search, but old invoices and booking records remain untouched in the database for billing history audits.

### B. Indexing Strategy for Fast Search
Searching for gear in a city (like "Coimbatore") can get slow when there are millions of rows. 
*   We created a **Composite Index** `idx_equipment_search` on three columns: `category`, `city`, and `availability_status`.
*   Think of an index like the alphabetical index at the back of a textbook. Instead of reading the entire database (a full table scan), MySQL looks at the index card to find matching listings instantly in under 10ms.

### C. Preventing Money Rounding Errors (BigDecimal)
For monetary amounts (like ₹1200.50), RentTech *never* uses float or double types. Computers struggle to store decimals accurately in float formats (e.g. `1200.50` might become `1200.5000000021`). We use MySQL's native `DECIMAL(10,2)` type, which guarantees absolute rounding precision for currency math.
