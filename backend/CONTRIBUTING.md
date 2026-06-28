# RentTech Backend Coding Standards & Guidelines

This document outlines the coding style, directory conventions, and standards for the RentTech backend.

---

## 1. Naming & Class Conventions

### 1.1 Packages
-   Must be lowercase without underscores.
-   Follow feature-based grouping: `com.renttech.modules.<feature_name>`
-   Layer subfolders: `controller`, `service`, `repository`, `entity`, `dto`, `mapper`.

### 1.2 Classes & Interfaces
-   **Classes**: CamelCase starting with a capital letter (e.g., `BookingService`, `UserController`).
-   **Interfaces**: Standard CamelCase names without "I" prefixes (e.g., `UserDetailsService`, `BookingRepository`).
-   **Entities**: Database mapping models named as singular nouns (e.g., `Listing`, `Booking`).
-   **DTOs**: Suffix with "Dto" or "Request"/"Response" (e.g., `LoginRequest`, `ListingResponse`).
-   **Controllers**: Suffix with "Controller" (e.g., `AuthController`).
-   **Services**: Suffix with "Service" (e.g., `PaymentService`).
-   **Mappers**: Suffix with "Mapper" (e.g., `UserMapper`).

---

## 2. Structure & Design Standards

### 2.1 Layer Separation (Clean Architecture)
*   **Controller Layer**: Handles REST annotations, validation checks, and DTO mappings. Business logic is prohibited here.
*   **Service Layer**: Encapsulates core use cases and transactions. decodes entities and coordinates repositories.
*   **Repository Layer**: Focuses strictly on data retrieval.

### 2.2 Validation
-   Use Bean Validation annotations (`@NotNull`, `@NotBlank`, `@Size`, `@Min`) on Request DTO fields.
-   Trigger validation in controllers using the `@Valid` annotation.

### 2.3 Exception Handling
-   Avoid throwing raw generic Exceptions. Use custom exceptions (e.g., `ResourceNotFoundException`, `UnauthorizedAccessException`).
-   Use a single `@RestControllerAdvice` class (`com.renttech.exception.GlobalExceptionHandler`) to trap errors and return standard API error envelopes.

---

## 3. Git Commit Message Conventions

We follow Conventional Commits:
-   `feat: add listing photo upload controller`
-   `fix: resolve JWT signature validation bug`
-   `docs: update contributing guidelines`
-   `test: compile unit tests for auth module`
-   `chore: set up project maven package definitions`
