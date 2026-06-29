package com.renttech.exception;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.ResponseStatus;

@ResponseStatus(HttpStatus.FORBIDDEN)
public class UnauthorizedImageAccessException extends RuntimeException {
    public UnauthorizedImageAccessException(String message) {
        super(message);
    }
}
