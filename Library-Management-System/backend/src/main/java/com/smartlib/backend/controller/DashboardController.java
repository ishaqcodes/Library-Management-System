package com.smartlib.backend.controller;

import java.util.HashMap;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.smartlib.backend.entity.College;
import com.smartlib.backend.entity.User;
import com.smartlib.backend.enums.Role;
import com.smartlib.backend.repository.BookRepository;
import com.smartlib.backend.repository.BorrowedBookRepository;
import com.smartlib.backend.repository.UserRepository;

import lombok.RequiredArgsConstructor;

/**
 * Controller responsible for providing aggregated data for the Dashboard.
 * Ensures data is scoped strictly to the requesting Admin's college.
 */
@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
public class DashboardController {

    private final BookRepository bookRepository;
    private final UserRepository userRepository;
    private final BorrowedBookRepository borrowedBookRepository;

    /**
     * Retrieves key statistics for the admin dashboard.
     * Stats include Total Books, Total Students, and Currently Issued Books.
     *
     * @param adminId The ID of the admin to identify the target college.
     * @return A Map containing the statistical counts.
     */
    @GetMapping("/stats")
    public ResponseEntity<?> getDashboardStats(@RequestParam Long adminId) {
        // 1. Retrieve the Admin User
        User admin = userRepository.findById(adminId)
                .orElseThrow(() -> new RuntimeException("User not found with ID: " + adminId));

        // 2. Validate College Assignment
        College college = admin.getCollege();
        if (college == null) {
            return ResponseEntity.badRequest().body("Access Denied: User is not assigned to any college.");
        }

        // 3. Aggregate Data (Scoped to the Admin's College)
        long totalBooks = bookRepository.countByCollege(college);
        long totalStudents = userRepository.countByCollegeAndRole(college, Role.USER);
        
        // Count active loans (where return date is null)
        long issuedBooks = borrowedBookRepository.countByUser_CollegeAndActualReturnDateIsNull(college);

        // 4. Construct and Return Response
        Map<String, Long> stats = new HashMap<>();
        stats.put("totalBooks", totalBooks);
        stats.put("totalUsers", totalStudents);
        stats.put("issuedBooks", issuedBooks);

        return ResponseEntity.ok(stats);
    }
}