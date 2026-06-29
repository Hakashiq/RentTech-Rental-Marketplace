package com.renttech.exception;

public class DuplicateKYCRequestException extends RuntimeException {
    public DuplicateKYCRequestException(String message) {
        super(message);
    }
}
