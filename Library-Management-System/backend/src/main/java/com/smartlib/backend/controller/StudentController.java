package com.smartlib.backend.controller;

import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.smartlib.backend.dto.request.RegisterRequest;
import com.smartlib.backend.entity.User;
import com.smartlib.backend.service.StudentService;

import lombok.RequiredArgsConstructor;

/**
 * Controller responsible for managing Student entities.
 * Ensures all student operations (Creation, Retrieval) are scoped 
 * to the specific college of the requesting Administrator.
 */
@RestController
@RequestMapping("/api/students")
@RequiredArgsConstructor
public class StudentController {

    private final StudentService studentService;
    private static final Logger logger = LoggerFactory.getLogger(StudentController.class);

    /**
     * Registers a new student and links them to the administrator's college.
     *
     * @param request The student registration details.
     * @param adminId The ID of the admin performing the action (used for college association).
     * @return Success message with the new Student ID or error details.
     */
    @PostMapping("/add")
    public ResponseEntity<?> addStudent(@RequestBody RegisterRequest request, @RequestParam Long adminId) {
        logger.info("Request received to add new student. Admin ID: {}", adminId);
        try {
            User newStudent = studentService.addStudent(request, adminId);
            logger.info("Student added successfully. ID: {}", newStudent.getId());
            return ResponseEntity.ok("Student added successfully! ID: " + newStudent.getId());
        } catch (RuntimeException e) {
            logger.error("Failed to add student: {}", e.getMessage());
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    /**
     * Retrieves a list of all students belonging to the administrator's college.
     *
     * @param adminId The ID of the requesting admin.
     * @return List of Student entities.
     */
    @GetMapping("/all")
    public ResponseEntity<?> getAllStudents(@RequestParam Long adminId) {
        try {
            List<User> students = studentService.getAllStudents(adminId);
            return ResponseEntity.ok(students);
        } catch (RuntimeException e) {
            logger.error("Failed to fetch student list: {}", e.getMessage());
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
}