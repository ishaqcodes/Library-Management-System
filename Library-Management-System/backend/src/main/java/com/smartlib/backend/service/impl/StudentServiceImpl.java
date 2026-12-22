package com.smartlib.backend.service.impl;

import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.smartlib.backend.dto.request.RegisterRequest;
import com.smartlib.backend.entity.User;
import com.smartlib.backend.enums.Role;
import com.smartlib.backend.repository.UserRepository;
import com.smartlib.backend.service.StudentService;

import lombok.RequiredArgsConstructor;

/**
 * Implementation of the Student Service.
 * Manages student registration and lifecycle, ensuring all operations 
 * are scoped to the Admin's respective college.
 */
@Service
@RequiredArgsConstructor
public class StudentServiceImpl implements StudentService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private static final Logger logger = LoggerFactory.getLogger(StudentServiceImpl.class);

    /**
     * Registers a new student and automatically links them to the performing Admin's college.
     *
     * @param request Student registration details.
     * @param adminId The ID of the Admin creating the record.
     * @return The saved Student entity.
     */
    @Override
    @Transactional
    public User addStudent(RegisterRequest request, Long adminId) {
        logger.info("Admin {} is attempting to add a new student: {}", adminId, request.getEmail());

        // 1. Identify Admin and College Context
        User admin = userRepository.findById(adminId)
                .orElseThrow(() -> new RuntimeException("Administrator record not found."));

        if (admin.getCollege() == null) {
            logger.error("Operation failed: Admin {} is not linked to any college.", admin.getEmail());
            throw new RuntimeException("This Admin is not assigned to any College!");
        }

        // 2. Email Validation
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Error: Email address already registered.");
        }

        // 3. Construct Student Profile
        // Defaulting password to '123456' if not provided in the request
        String rawPassword = (request.getPassword() != null && !request.getPassword().isEmpty()) 
                             ? request.getPassword() : "123456";

        User student = User.builder()
                .name(request.getName())
                .email(request.getEmail())
                .phoneNumber(request.getPhoneNumber())
                .password(passwordEncoder.encode(rawPassword))
                .role(Role.USER) // Enforcing Student role
                .college(admin.getCollege()) // Inheriting College from Admin
                .build();

        logger.info("Student {} successfully added to college: {}", student.getEmail(), admin.getCollege().getName());
        return userRepository.save(student);
    }

    /**
     * Fetches all users with the role 'USER' belonging to the same college as the Admin.
     *
     * @param adminId The ID of the requesting Admin.
     * @return List of students for the specific institution.
     */
    @Override
    public List<User> getAllStudents(Long adminId) {
        User admin = userRepository.findById(adminId)
                .orElseThrow(() -> new RuntimeException("Admin context not found."));

        if (admin.getCollege() == null) {
            throw new RuntimeException("Access Denied: Admin not assigned to a college context.");
        }

        logger.debug("Retrieving student list for college: {}", admin.getCollege().getName());
        return userRepository.findByCollegeAndRole(admin.getCollege(), Role.USER);
    }

    /**
     * Permanently removes a student record.
     * Includes a safeguard to prevent accidental deletion of administrative accounts.
     *
     * @param id The ID of the user to be deleted.
     */
    @Override
    @Transactional
    public void deleteStudent(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Student record not found."));
        
        // Security check to prevent privilege escalation or accidental admin removal
        if (user.getRole() != Role.USER) {
            logger.warn("Unauthorized deletion attempt for non-student account: {}", user.getEmail());
            throw new RuntimeException("Action Denied: Only student accounts can be deleted through this interface.");
        }
        
        userRepository.delete(user);
        logger.info("Successfully deleted student record ID: {}", id);
    }
}