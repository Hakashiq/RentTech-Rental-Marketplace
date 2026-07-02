# Global Exception Handling

## 1. Introduction
This document explains how RentTech intercepts runtime exceptions and returns formatted error JSON responses.

## 2. Why do we need it?
Analogy: A customer service desk. If a system error occurs, you don't show the user the internal blueprint (Stack Trace). You give them a clear, polite explanation (ApiResponse).

## 3. Where is it located?
GlobalExceptionHandler.java in com.renttech.exception/

## 4. Code Flow
Exception thrown in Service -> Intercepted by GlobalExceptionHandler -> Mapped to HttpStatus -> Returned as ApiResponse.

## 5. Class-by-Class Explanation
GlobalExceptionHandler: Controller advice class intercepting runtime exceptions.
ApiResponse: Standard wrapper for error responses.

## 6. Method-by-Method Explanation
handleResourceNotFound(): Returns 404 for missing rows.
handleBookingConflict(): Returns 409 for date overlaps.

## 7. Database Interaction
Prevents database exceptions (like unique constraint violations) from leaking raw SQL error messages to client consoles.

## 8. Request Example
Exception: BookingConflictException
Response: { success: false, message: 'Dates overlap', errors: ['Dates conflict'] } (409 Status)

## 9. Internal Execution
Spring matches the thrown exception type with the closest @ExceptionHandler method inside GlobalExceptionHandler bean.

## 10. Common Bugs
Leaking database stack traces, creating security issues. Solution: Catch general Exception class to return clean 500 error.

## 11. Interview Questions
Q1: Explain the role of @RestControllerAdvice.
Answer: It allows central handling of exceptions across all REST controllers, promoting clean code.

## 12. Summary
Key Takeaways: Exception interceptors decouple error logic, returning formatted API error JSON arrays instead of stack traces.
