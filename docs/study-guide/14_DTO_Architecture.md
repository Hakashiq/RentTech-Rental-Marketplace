# DTO Architecture

## 1. Introduction
This document details Data Transfer Objects (DTOs) in RentTech and explains why we decouple client data from DB entities.

## 2. Why do we need it?
Analogy: Envelopes. When sending a letter, you put it in a clean envelope (DTO). You don't send the entire folder (Entity) containing confidential internal notes.

## 3. Where is it located?
com.renttech.modules.*.dto/

## 4. Code Flow
Request DTO -> Controller validation -> Mapper -> Entity -> Repository -> Mapper -> Response DTO -> Client Response.

## 5. Class-by-Class Explanation
BookingRequest: Holds date parameters for booking request payloads.
BookingResponse: Mapped output containing ID, total price, and status.

## 6. Method-by-Method Explanation
validation annotations like @NotBlank, @Min, and @NotNull enforce request validation boundaries.

## 7. Database Interaction
DTOs protect database integrity by ensuring only validated, clean fields are mapped onto database entities.

## 8. Request Example
BookingRequest: { equipmentId: 5, startDate: '2026-07-05', endDate: '2026-07-10' }

## 9. Internal Execution
1. Controller receives JSON.
2. Jackson deserializes JSON to DTO.
3. Hibernate Validator checks annotations.
4. Controller processes request.

## 10. Common Bugs
Omiting @Valid in controller methods, letting invalid request payloads bypass validation checks. Solution: Always apply @Valid annotation.

## 11. Interview Questions
Q1: Why do we decouple Entities from DTOs?
Answer: To prevent security leaks, control serialization, and shield client APIs from database design changes.

## 12. Summary
Key Takeaways: DTOs define clean API contracts, validating inputs and wrapping database attributes safely.
