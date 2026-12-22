package com.smartlib.backend.dto.request;

import lombok.Data;

/**
 * Data Transfer Object (DTO) for User Authentication.
 * Encapsulates the credentials (email and password) required for the login process.
 */
@Data
public class LoginRequest {
    
    private String email;
    private String password;
}