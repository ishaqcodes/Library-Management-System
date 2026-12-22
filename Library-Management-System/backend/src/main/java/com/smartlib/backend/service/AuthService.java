package com.smartlib.backend.service;

import com.smartlib.backend.dto.request.LoginRequest;
import com.smartlib.backend.dto.request.RegisterRequest;
import com.smartlib.backend.entity.User;

/**
 * Service interface defining the authentication and registration contract.
 * This service handles user onboarding, identity verification via OTP, 
 * and secure session authentication.
 */
public interface AuthService {

    /**
     * Registers a new user in the system based on the provided details.
     * * @param request The data transfer object containing user registration information.
     * @return The successfully persisted User entity.
     */
    User register(RegisterRequest request);
    
    /**
     * Authenticates a user and retrieves their profile details.
     * * @param request The data transfer object containing email and password credentials.
     * @return The authenticated User entity.
     */
    User login(LoginRequest request);

    /**
     * Generates and dispatches a One-Time Password (OTP) to the specified email address.
     * This is typically used to verify the email ownership before completing registration.
     * * @param email The target email address for OTP delivery.
     */
    void sendRegistrationOtp(String email);
}