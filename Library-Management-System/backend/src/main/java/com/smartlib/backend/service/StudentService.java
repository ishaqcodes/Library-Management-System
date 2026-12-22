package com.smartlib.backend.service;

import java.util.List;

import com.smartlib.backend.dto.request.RegisterRequest;
import com.smartlib.backend.entity.User;

/**
 * Service interface for managing Student-related operations.
 * Enforces multi-tenancy by scoping student management to the 
 * administrator's specific college context.
 */
public interface StudentService {

    /**
     * Registers a new student and automatically associates them with 
     * the college of the performing administrator.
     * * @param request  The student registration details.
     * @param adminId  The ID of the Admin creating the record (used to identify the college).
     * @return The persisted Student (User) entity.
     */
    User addStudent(RegisterRequest request, Long adminId);
    
    /**
     * Retrieves all students belonging to the same college as the administrator.
     * * @param adminId  The ID of the Admin requesting the list.
     * @return A list of students filtered by the administrator's college.
     */
    List<User> getAllStudents(Long adminId);
    
    /**
     * Permanently deletes a student record from the system.
     * * @param id  The unique identifier of the student to be removed.
     */
    void deleteStudent(Long id);
}