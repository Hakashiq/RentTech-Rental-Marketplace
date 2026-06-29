package com.renttech.exception;

public class UnauthorizedKYCAccessException extends RuntimeException {
    public UnauthorizedKYCAccessException(String message) {
        super(message);
    }
}
