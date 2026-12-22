package com.smartlib.backend.controller;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.smartlib.backend.entity.College;
import com.smartlib.backend.repository.CollegeRepository;

import lombok.RequiredArgsConstructor;

/**
 * Controller dedicated to Super Admin operations.
 * Primarily handles the onboarding and management of Colleges within the system.
 */
@RestController
@RequestMapping("/api/super-admin")
@RequiredArgsConstructor
public class SuperAdminController {

    private final CollegeRepository collegeRepository;
    private static final Logger logger = LoggerFactory.getLogger(SuperAdminController.class);

    /**
     * Registers a new College in the database.
     *
     * @param college The college entity containing name, address, etc.
     * @return Success response with the generated College ID.
     */
    @PostMapping("/add-college")
    public ResponseEntity<?> addCollege(@RequestBody College college) {
        logger.info("Request received to register new college: {}", college.getName());
        try {
            College saved = collegeRepository.save(college);
            logger.info("College registered successfully. ID: {}", saved.getId());
            return ResponseEntity.ok("College Created! College ID: " + saved.getId());
        } catch (Exception e) {
            logger.error("Failed to register college: {}", e.getMessage());
            return ResponseEntity.badRequest().body("Error: " + e.getMessage());
        }
    }
}