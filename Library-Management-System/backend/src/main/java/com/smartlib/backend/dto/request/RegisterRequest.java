package com.smartlib.backend.dto.request;

import lombok.Data;

/**
 * Data Transfer Object (DTO) for User Registration.
 * Collects all necessary details to create a new user account, 
 * including verification credentials and institutional association.
 */
@Data
public class RegisterRequest {

    private String name;
    private String email;
    private String password;
    private String phoneNumber;

    /**
     * One-Time Password used for email verification during the registration process.
     */
    private String otp;

    /**
     * The unique identifier of the College this user belongs to.
     * Required to associate the user with the correct institution context.
     */
    private Long collegeId;
}