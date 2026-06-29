package com.renttech.exception;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.ResponseStatus;

@ResponseStatus(HttpStatus.BAD_REQUEST)
public class MaximumImageLimitException extends RuntimeException {
    public MaximumImageLimitException(String message) {
        super(message);
    }
}
