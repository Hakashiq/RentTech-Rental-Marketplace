package com.renttech.exception;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.ResponseStatus;

@ResponseStatus(HttpStatus.FORBIDDEN)
public class UnauthorizedEquipmentAccessException extends RuntimeException {
    public UnauthorizedEquipmentAccessException(String message) {
        super(message);
    }
}
