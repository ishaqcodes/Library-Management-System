package com.smartlib.backend.controller;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.smartlib.backend.dto.request.IssueBookRequest;
import com.smartlib.backend.entity.BorrowedBook;
import com.smartlib.backend.service.BorrowedBookService;

import lombok.RequiredArgsConstructor;

/**
 * REST Controller for managing book circulation (Borrowing and Returning).
 * Handles the lifecycle of book issuance and return records.
 */
@RestController
@RequestMapping("/api/borrow")
@RequiredArgsConstructor
public class BorrowedBookController {

    private final BorrowedBookService borrowedBookService;
    private static final Logger logger = LoggerFactory.getLogger(BorrowedBookController.class);

    /**
     * Issues a book to a student based on the provided request details.
     *
     * @param request Contains User ID, Book ID, and Duration.
     * @return The created BorrowedBook record or error message.
     */
    @PostMapping("/issue")
    public ResponseEntity<?> issueBook(@RequestBody IssueBookRequest request) {
        logger.info("Request received to issue book. BookID: {}, UserID: {}", request.getBookId(), request.getUserId());
        try {
            BorrowedBook issuedBook = borrowedBookService.issueBook(request);
            logger.info("Book issued successfully. Record ID: {}", issuedBook.getId());
            return ResponseEntity.ok("Book issued successfully. Transaction ID: " + issuedBook.getId());
        } catch (Exception e) {
            logger.error("Failed to issue book: {}", e.getMessage());
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    /**
     * Process the return of a borrowed book.
     *
     * @param id The ID of the BorrowedBook record.
     * @return Success message or error details.
     */
    @PostMapping("/return/{id}")
    public ResponseEntity<?> returnBook(@PathVariable Long id) {
        logger.info("Request received to return book with Record ID: {}", id);
        try {
            borrowedBookService.returnBook(id);
            logger.info("Book returned successfully for Record ID: {}", id);
            return ResponseEntity.ok("Book returned successfully!");
        } catch (Exception e) {
            logger.error("Failed to return book: {}", e.getMessage());
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    /**
     * Retrieves a list of all issued books for a specific admin's college.
     *
     * @param adminId The ID of the admin requesting the list (used for college filtering).
     * @return List of BorrowedBook records.
     */
    @GetMapping("/issued")
    public ResponseEntity<?> getIssuedBooks(@RequestParam Long adminId) {
        return ResponseEntity.ok(borrowedBookService.getIssuedBooks(adminId));
    }

    /**
     * Retrieves the borrowing history for a specific student.
     *
     * @param userId The ID of the student.
     * @return List of books borrowed by the student.
     */
    @GetMapping("/my-books")
    public ResponseEntity<?> getMyBorrowedBooks(@RequestParam Long userId) {
        return ResponseEntity.ok(borrowedBookService.getMyBorrowedBooks(userId));
    }
}