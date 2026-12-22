package com.smartlib.backend.service.impl;

import java.util.HashMap;
import java.util.Map;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.smartlib.backend.dto.request.LoginRequest;
import com.smartlib.backend.dto.request.RegisterRequest;
import com.smartlib.backend.entity.College;
import com.smartlib.backend.entity.User;
import com.smartlib.backend.enums.Role;
import com.smartlib.backend.repository.CollegeRepository;
import com.smartlib.backend.repository.UserRepository;
import com.smartlib.backend.service.AuthService;
import com.smartlib.backend.service.EmailService;
import com.smartlib.backend.utils.OtpUtil;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;

/**
 * Implementation of Authentication Service.
 * Manages user registration with OTP verification, institutional linkage,
 * and credential-based authentication.
 */
@Service
@RequiredArgsConstructor
public class AuthServiceImpl implements AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final EmailService emailService;
    private final OtpUtil otpUtil;
    private final CollegeRepository collegeRepository;

    private static final Logger logger = LoggerFactory.getLogger(AuthServiceImpl.class);

    // Temporary in-memory storage for OTPs. 
    // Consider using Redis for production to support distributed environments and expiration.
    private final Map<String, String> otpStorage = new HashMap<>();

    /**
     * Generates and sends an OTP to the user's email for registration verification.
     * * @param email The recipient's email address.
     */
    @Override
    public void sendRegistrationOtp(String email) {
        if (userRepository.existsByEmail(email)) {
            logger.warn("Registration attempt failed: Email {} is already registered.", email);
            throw new RuntimeException("Email already registered!");
        }

        String otp = otpUtil.generateOtp();
        otpStorage.put(email, otp);
        
        logger.info("Generated OTP for {}: {}", email, otp);
        emailService.sendOtpEmail(email, otp);
    }

    /**
     * Registers a new user after successful OTP verification.
     * Links the user to a specific College and assigns the ADMIN role by default.
     *
     * @param request Registration details including Name, Email, Password, and OTP.
     * @return The persisted User entity.
     */
    @Override
    @Transactional
    public User register(RegisterRequest request) {
        logger.info("Starting registration process for email: {}", request.getEmail());

        // 1. Verify OTP
        String serverOtp = otpStorage.get(request.getEmail());
        if (serverOtp == null || !serverOtp.equals(request.getOtp())) {
            logger.error("Registration failed: Invalid or expired OTP for {}", request.getEmail());
            throw new RuntimeException("Invalid or Expired OTP!");
        }

        // 2. Duplicate Check
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Email already exists!");
        }

        // 3. Build User Object
        User user = User.builder()
                .name(request.getName())
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .phoneNumber(request.getPhoneNumber())
                .role(Role.ADMIN) // Default role for college-level administrators
                .build();

        // 4. Associate College
        if (request.getCollegeId() != null) {
            College college = collegeRepository.findById(request.getCollegeId())
                    .orElseThrow(() -> new RuntimeException("Invalid College ID! Please ensure the college is registered first."));
            user.setCollege(college);
            logger.info("Linking user {} to college: {}", request.getEmail(), college.getName());
        }

        // Clear sensitive OTP data after use
        otpStorage.remove(request.getEmail());

        // 5. Persist User (Using saveAndFlush to ensure immediate DB reflection)
        User savedUser = userRepository.saveAndFlush(user);

        logger.info("User registered successfully in database. ID: {}", savedUser.getId());
        return savedUser;
    }

    /**
     * Authenticates a user based on email and password.
     *
     * @param request Login credentials.
     * @return The authenticated User entity.
     */
    @Override
    public User login(LoginRequest request) {
        logger.info("Authentication attempt for email: {}", request.getEmail());
        
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("User not found with the provided credentials."));

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            logger.warn("Authentication failed: Incorrect password for {}", request.getEmail());
            throw new RuntimeException("Invalid Password");
        }

        logger.info("User {} authenticated successfully.", user.getEmail());
        return user;
    }
}