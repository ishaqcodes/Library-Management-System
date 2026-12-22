package com.smartlib.backend.controller;

import java.util.Map;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.smartlib.backend.dto.request.LoginRequest;
import com.smartlib.backend.dto.request.RegisterRequest;
import com.smartlib.backend.dto.response.LoginResponse;
import com.smartlib.backend.entity.User;
import com.smartlib.backend.service.JwtService;
import com.smartlib.backend.service.impl.AuthServiceImpl;

import lombok.RequiredArgsConstructor;

/**
 * Controller responsible for handling authentication-related endpoints.
 * Includes OTP generation, User Registration, and Login operations.
 */
@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    // Injecting Implementation directly to access specific methods (e.g., sendRegistrationOtp)
    // not present in the generic interface.
    private final AuthServiceImpl authService;
    private final JwtService jwtService;

    private static final Logger logger = LoggerFactory.getLogger(AuthController.class);

    /**
     * Endpoint to trigger an OTP for email verification during registration.
     *
     * @param request Map containing the 'email' key.
     * @return Success message or error details.
     */
    @PostMapping("/send-otp")
    public ResponseEntity<?> sendOtp(@RequestBody Map<String, String> request) {
        try {
            String email = request.get("email");
            authService.sendRegistrationOtp(email);
            logger.info("OTP generation requested for email: {}", email);
            return ResponseEntity.ok("OTP sent successfully to " + email);
        } catch (RuntimeException e) {
            logger.error("Failed to send OTP: {}", e.getMessage());
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    /**
     * Endpoint to register a new user.
     * Requires valid OTP verification within the service layer.
     *
     * @param request The registration details (Name, Email, Password, OTP, etc.).
     * @return Success message.
     */
    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody RegisterRequest request) {
        logger.info("Registration request received for email: {}", request.getEmail());

        try {
            authService.register(request);
            logger.info("User registered successfully: {}", request.getEmail());
            return ResponseEntity.ok("User registered successfully! Please Login.");
        } catch (RuntimeException e) {
            logger.error("Registration failed: {}", e.getMessage());
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    /**
     * Endpoint to authenticate a user and generate a JWT token.
     *
     * @param request Login credentials (Email, Password).
     * @return LoginResponse containing User details and JWT Token.
     */
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest request) {
        try {
            User user = authService.login(request);

            // Generate JWT Token
            String jwtToken = jwtService.generateToken(user);

            // Build Response
            LoginResponse response = LoginResponse.builder()
                    .id(user.getId())
                    .name(user.getName())
                    .email(user.getEmail())
                    .role(user.getRole().toString())
                    .token(jwtToken)
                    .build();

            logger.info("User logged in successfully: {}", user.getEmail());
            return ResponseEntity.ok(response);
        } catch (RuntimeException e) {
            logger.warn("Login failed: {}", e.getMessage());
            return ResponseEntity.status(401).body(e.getMessage());
        }
    }
}