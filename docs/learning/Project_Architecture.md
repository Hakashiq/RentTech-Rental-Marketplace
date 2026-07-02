# RentTech Project Architecture Guide

Welcome! This guide explains the architectural design of RentTech in simple, jargon-free English. 

---

## 1. Clean Architecture Philosophy
RentTech is structured using **Clean Architecture** (also known as Onion Architecture). The main goal is to separate our code into distinct layers so that changes in one area (like changing the database from MySQL to PostgreSQL, or replacing a React screen) do not break the core business rules.

```mermaid
graph TD
    A[Clients: React Frontend / Mobile App] --> B[Controller Layer: REST APIs]
    B --> C[Service Layer: Business Logic]
    C --> D[Repository Layer: Database Queries]
    D --> E[Database: MySQL]
```

*   **Entities (Core)**: The central business objects (User, Equipment, Booking, Payment, Review). They represent the actual domain concepts and have zero knowledge of other layers.
*   **Services (Business Logic)**: Classes that execute user scenarios (e.g. "Calculate rental duration and verify overlap"). They contain the core logic and coordinate between repositories and entities.
*   **Controllers (API Ports)**: Entry points that receive HTTP requests from the browser, validate inputs, call services, and return standard JSON outputs.
*   **Repositories (Data Access)**: Interfaces that handle reading/writing data from the database.

---

## 2. Package Structure
The codebase follows a **Feature-by-Package** (Modular) folder layout. Instead of dumping all controllers in one folder and all models in another, we group them by functional module:

```
com.renttech.modules/
├── auth/           # Registration, login, and JWT generation
├── kyc/            # Identity document upload and admin approval
├── equipment/      # Gear listing and images
├── booking/        # Rent requests, overlapping validation, and statuses
├── payment/        # Checkout simulations, security deposit release, and invoices
├── review/         # Ratings and user reputation aggregates
└── notification/   # In-app message center and system alerts
```

Grouping code by feature makes it extremely easy to scale because adding or removing a feature is self-contained.

---

## 3. Data Flow Scenario (How a Booking request travels)

```mermaid
sequenceDiagram
    autonumber
    Renter->>Controller: POST /bookings (Equipment ID, Dates)
    Controller->>Service: Validates JSON format & routes call
    Service->>Repository: Check date overlaps in DB
    Repository-->>Service: Returns active bookings
    Service->>Entity: Calculates duration & totals
    Service->>Repository: Save new Booking (PENDING status)
    Service->>Notification: Trigger notification for listing Owner
    Service-->>Controller: Return Booking Response DTO
    Controller-->>Renter: JSON Success Response (201 Created)
```

1.  **Request Entry**: The renter clicks "Book Now". The browser sends a `POST` request to the controller.
2.  **DTO Conversion**: The controller receives the raw request parameters and converts them into a Data Transfer Object (DTO) to strip out internal details.
3.  **Validation**: The controller checks if the dates are valid.
4.  **Service Processing**: The service layer loads the equipment from the database, checks for overlaps, calculates the rental duration price, and saves the new booking as `PENDING`.
5.  **Side Effects**: The service triggers an alert to notify the listing owner of the request.
6.  **Response**: The newly saved booking is mapped back to a clean response DTO and sent back to the browser.
