package com.renttech.exception;

public class KYCAlreadyApprovedException extends RuntimeException {
    public KYCAlreadyApprovedException(String message) {
        super(message);
    }
}
