package com.smartlib.backend.utils;

import java.security.SecureRandom;

import org.springframework.stereotype.Component;

/**
 * Utility class for generating cryptographically secure One-Time Passwords (OTP).
 * Primarily used during the user registration and verification workflow.
 */
@Component
public class OtpUtil {

    private final SecureRandom secureRandom = new SecureRandom();

    /**
     * Generates a 6-digit numeric OTP.
     * The generated value is guaranteed to be between 100,000 and 999,999.
     * * @return A string representing the 6-digit OTP.
     */
    public String generateOtp() {
        // Generates a value from 0 to 899,999 then adds 100,000
        int randomNumber = 100000 + secureRandom.nextInt(900000);
        return String.valueOf(randomNumber);
    }
}