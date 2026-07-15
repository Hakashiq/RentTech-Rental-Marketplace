package com.renttech.exception;

import com.renttech.common.ApiResponse;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.core.AuthenticationException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.util.List;
import java.util.stream.Collectors;

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ApiResponse<Void>> handleValidationErrors(MethodArgumentNotValidException ex) {
        List<String> errors = ex.getBindingResult().getFieldErrors()
                .stream()
                .map(error -> error.getField() + ": " + error.getDefaultMessage())
                .collect(Collectors.toList());
        
        ApiResponse<Void> response = ApiResponse.error("Validation failed", errors);
        return new ResponseEntity<>(response, HttpStatus.BAD_REQUEST);
    }

    @ExceptionHandler(DuplicateEmailException.class)
    public ResponseEntity<ApiResponse<Void>> handleDuplicateEmail(DuplicateEmailException ex) {
        ApiResponse<Void> response = ApiResponse.error(ex.getMessage(), ex.getMessage());
        return new ResponseEntity<>(response, HttpStatus.BAD_REQUEST);
    }

    @ExceptionHandler(ResourceNotFoundException.class)
    public ResponseEntity<ApiResponse<Void>> handleResourceNotFound(ResourceNotFoundException ex) {
        ApiResponse<Void> response = ApiResponse.error(ex.getMessage(), ex.getMessage());
        return new ResponseEntity<>(response, HttpStatus.NOT_FOUND);
    }

    @ExceptionHandler(EquipmentNotFoundException.class)
    public ResponseEntity<ApiResponse<Void>> handleEquipmentNotFound(EquipmentNotFoundException ex) {
        ApiResponse<Void> response = ApiResponse.error(ex.getMessage(), ex.getMessage());
        return new ResponseEntity<>(response, HttpStatus.NOT_FOUND);
    }

    @ExceptionHandler(UnauthorizedEquipmentAccessException.class)
    public ResponseEntity<ApiResponse<Void>> handleUnauthorizedEquipmentAccess(UnauthorizedEquipmentAccessException ex) {
        ApiResponse<Void> response = ApiResponse.error(ex.getMessage(), ex.getMessage());
        return new ResponseEntity<>(response, HttpStatus.FORBIDDEN);
    }

    @ExceptionHandler(BookingNotFoundException.class)
    public ResponseEntity<ApiResponse<Void>> handleBookingNotFound(BookingNotFoundException ex) {
        ApiResponse<Void> response = ApiResponse.error(ex.getMessage(), ex.getMessage());
        return new ResponseEntity<>(response, HttpStatus.NOT_FOUND);
    }

    @ExceptionHandler(BookingConflictException.class)
    public ResponseEntity<ApiResponse<Void>> handleBookingConflict(BookingConflictException ex) {
        ApiResponse<Void> response = ApiResponse.error(ex.getMessage(), ex.getMessage());
        return new ResponseEntity<>(response, HttpStatus.CONFLICT);
    }

    @ExceptionHandler(InvalidBookingException.class)
    public ResponseEntity<ApiResponse<Void>> handleInvalidBooking(InvalidBookingException ex) {
        ApiResponse<Void> response = ApiResponse.error(ex.getMessage(), ex.getMessage());
        return new ResponseEntity<>(response, HttpStatus.BAD_REQUEST);
    }

    @ExceptionHandler(UnauthorizedBookingAccessException.class)
    public ResponseEntity<ApiResponse<Void>> handleUnauthorizedBookingAccess(UnauthorizedBookingAccessException ex) {
        ApiResponse<Void> response = ApiResponse.error(ex.getMessage(), ex.getMessage());
        return new ResponseEntity<>(response, HttpStatus.FORBIDDEN);
    }

    @ExceptionHandler(ImageUploadException.class)
    public ResponseEntity<ApiResponse<Void>> handleImageUploadException(ImageUploadException ex) {
        ApiResponse<Void> response = ApiResponse.error(ex.getMessage(), ex.getMessage());
        return new ResponseEntity<>(response, HttpStatus.INTERNAL_SERVER_ERROR);
    }

    @ExceptionHandler(InvalidImageException.class)
    public ResponseEntity<ApiResponse<Void>> handleInvalidImageException(InvalidImageException ex) {
        ApiResponse<Void> response = ApiResponse.error(ex.getMessage(), ex.getMessage());
        return new ResponseEntity<>(response, HttpStatus.BAD_REQUEST);
    }

    @ExceptionHandler(MaximumImageLimitException.class)
    public ResponseEntity<ApiResponse<Void>> handleMaximumImageLimitException(MaximumImageLimitException ex) {
        ApiResponse<Void> response = ApiResponse.error(ex.getMessage(), ex.getMessage());
        return new ResponseEntity<>(response, HttpStatus.BAD_REQUEST);
    }

    @ExceptionHandler(UnauthorizedImageAccessException.class)
    public ResponseEntity<ApiResponse<Void>> handleUnauthorizedImageAccessException(UnauthorizedImageAccessException ex) {
        ApiResponse<Void> response = ApiResponse.error(ex.getMessage(), ex.getMessage());
        return new ResponseEntity<>(response, HttpStatus.FORBIDDEN);
    }

    @ExceptionHandler(org.springframework.web.multipart.MaxUploadSizeExceededException.class)
    public ResponseEntity<ApiResponse<Void>> handleMaxUploadSizeExceeded(org.springframework.web.multipart.MaxUploadSizeExceededException ex) {
        ApiResponse<Void> response = ApiResponse.error("Maximum upload size exceeded: File size exceeds the maximum limit of 5 MB", "Upload size exceeded");
        return new ResponseEntity<>(response, HttpStatus.BAD_REQUEST);
    }

    @ExceptionHandler(BadCredentialsException.class)
    public ResponseEntity<ApiResponse<Void>> handleBadCredentials(BadCredentialsException ex) {
        ApiResponse<Void> response = ApiResponse.error("Invalid email or password", "Authentication failed");
        return new ResponseEntity<>(response, HttpStatus.UNAUTHORIZED);
    }

    @ExceptionHandler(AuthenticationException.class)
    public ResponseEntity<ApiResponse<Void>> handleAuthenticationException(AuthenticationException ex) {
        ApiResponse<Void> response = ApiResponse.error(ex.getMessage(), ex.getMessage());
        return new ResponseEntity<>(response, HttpStatus.UNAUTHORIZED);
    }

    @ExceptionHandler(AccessDeniedException.class)
    public ResponseEntity<ApiResponse<Void>> handleAccessDenied(AccessDeniedException ex) {
        ApiResponse<Void> response = ApiResponse.error("Access denied: " + ex.getMessage(), "Access forbidden");
        return new ResponseEntity<>(response, HttpStatus.FORBIDDEN);
    }

    @ExceptionHandler(KYCNotFoundException.class)
    public ResponseEntity<ApiResponse<Void>> handleKYCNotFound(KYCNotFoundException ex) {
        ApiResponse<Void> response = ApiResponse.error(ex.getMessage(), ex.getMessage());
        return new ResponseEntity<>(response, HttpStatus.NOT_FOUND);
    }

    @ExceptionHandler(DuplicateKYCRequestException.class)
    public ResponseEntity<ApiResponse<Void>> handleDuplicateKYCRequest(DuplicateKYCRequestException ex) {
        ApiResponse<Void> response = ApiResponse.error(ex.getMessage(), ex.getMessage());
        return new ResponseEntity<>(response, HttpStatus.BAD_REQUEST);
    }

    @ExceptionHandler(InvalidKYCDocumentException.class)
    public ResponseEntity<ApiResponse<Void>> handleInvalidKYCDocument(InvalidKYCDocumentException ex) {
        ApiResponse<Void> response = ApiResponse.error(ex.getMessage(), ex.getMessage());
        return new ResponseEntity<>(response, HttpStatus.BAD_REQUEST);
    }

    @ExceptionHandler(KYCAlreadyApprovedException.class)
    public ResponseEntity<ApiResponse<Void>> handleKYCAlreadyApproved(KYCAlreadyApprovedException ex) {
        ApiResponse<Void> response = ApiResponse.error(ex.getMessage(), ex.getMessage());
        return new ResponseEntity<>(response, HttpStatus.BAD_REQUEST);
    }

    @ExceptionHandler(UnauthorizedKYCAccessException.class)
    public ResponseEntity<ApiResponse<Void>> handleUnauthorizedKYCAccess(UnauthorizedKYCAccessException ex) {
        ApiResponse<Void> response = ApiResponse.error(ex.getMessage(), ex.getMessage());
        return new ResponseEntity<>(response, HttpStatus.FORBIDDEN);
    }

    @ExceptionHandler(AccountSuspendedException.class)
    public ResponseEntity<ApiResponse<Void>> handleAccountSuspended(AccountSuspendedException ex) {
        ApiResponse<Void> response = ApiResponse.error(ex.getMessage(), ex.getMessage());
        return new ResponseEntity<>(response, HttpStatus.FORBIDDEN);
    }

    @ExceptionHandler(UnauthorizedAdminException.class)
    public ResponseEntity<ApiResponse<Void>> handleUnauthorizedAdmin(UnauthorizedAdminException ex) {
        ApiResponse<Void> response = ApiResponse.error(ex.getMessage(), ex.getMessage());
        return new ResponseEntity<>(response, HttpStatus.FORBIDDEN);
    }

    @ExceptionHandler(org.springframework.orm.ObjectOptimisticLockingFailureException.class)
    public ResponseEntity<ApiResponse<Void>> handleOptimisticLockingFailure(org.springframework.orm.ObjectOptimisticLockingFailureException ex) {
        ApiResponse<Void> response = ApiResponse.error("The resource was updated by another transaction. Please reload and try again.", "Optimistic lock conflict");
        return new ResponseEntity<>(response, HttpStatus.CONFLICT);
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ApiResponse<Void>> handleGenericException(Exception ex) {
        // Log the exception details internally, but do not leak stack traces to the API response
        ApiResponse<Void> response = ApiResponse.error("An unexpected error occurred: " + ex.getMessage(), "Internal server error");
        return new ResponseEntity<>(response, HttpStatus.INTERNAL_SERVER_ERROR);
    }
}
