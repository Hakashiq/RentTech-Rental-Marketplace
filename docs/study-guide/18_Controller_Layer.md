# Controller Layer

## 1. Introduction
This guide details backend REST controllers in RentTech, explaining endpoint mappings, request parameters, and payloads.

## 2. Why do we need it?
Analogy: A receptionist. The receptionist greets you, takes your request form (Payload), checks your details, and routes you to the correct department (Service).

## 3. Where is it located?
com.renttech.modules.*.controller/

## 4. Code Flow
HTTP Request -> Controller Routing -> JSON Validation -> Service Invocation -> Response Formatting -> HTTP Response.

## 5. Class-by-Class Explanation
BookingController: Maps /bookings endpoints.
EquipmentController: Maps /equipment endpoints.

## 6. Method-by-Method Explanation
createBooking(): Maps POST /bookings.
acceptBooking(): Maps PUT /bookings/{id}/accept.

## 7. Database Interaction
None directly. Controllers only accept parameters and return mapping response DTOs.

## 8. Request Example
POST /bookings
Body: { 'equipmentId': 1, 'startDate': '2026-07-03', 'endDate': '2026-07-05' }
Returns: 201 Created Status.

## 9. Internal Execution
Tomcat maps port 8080. DispatcherServlet matches context paths and executes the controller method handler.

## 10. Common Bugs
Writing business logic validations inside controllers. Solution: Controllers only validate syntax, delegate logic to services.

## 11. Interview Questions
Q1: What is @RestController?
Answer: It combines @Controller and @ResponseBody, automatically serializing Java response objects to JSON.

## 12. Summary
Key Takeaways: REST controllers route incoming HTTP requests, validate syntax, and return structured JSON responses.
