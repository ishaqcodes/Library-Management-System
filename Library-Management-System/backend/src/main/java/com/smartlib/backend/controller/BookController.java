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

import com.smartlib.backend.dto.request.BookRequest;
import com.smartlib.backend.entity.Book;
import com.smartlib.backend.service.impl.BookServiceImpl;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

/**
 * REST Controller for managing Book-related operations.
 * Handles endpoints for fetching and adding books to the library.
 */
@RestController
@RequestMapping("/api/books")
@RequiredArgsConstructor
public class BookController {

    private final BookServiceImpl bookService;
    private static final Logger logger = LoggerFactory.getLogger(BookController.class);

    /**
     * Retrieves all books associated with the specific college of the provided User ID.
     *
     * @param userId The ID of the user requesting the books.
     * @return List of books or an error message if User ID is missing.
     */
    @GetMapping("/all")
    public ResponseEntity<?> getAllBooks(@RequestParam(required = false) Long userId) {
        // Validate User ID presence
        if (userId == null) {
            logger.warn("Fetch books request rejected: Missing User ID.");
            return ResponseEntity.badRequest().body("User ID is required to fetch college books.");
        }
        return ResponseEntity.ok(bookService.getAllBooks(userId));
    }

    /**
     * Retrieves books specifically assigned or relevant to the user.
     * Endpoint: /api/books/my-books?userId={id}
     *
     * @param userId The ID of the user.
     * @return List of books.
     */
    @GetMapping("/my-books")
    public ResponseEntity<List<Book>> getMyBooks(@RequestParam Long userId) {
        return ResponseEntity.ok(bookService.getAllBooks(userId));
    }

    /**
     * Adds a new book to the library inventory.
     *
     * @param request The book details payload.
     * @return The created book object or error message.
     */
    @PostMapping("/add")
    public ResponseEntity<?> addBook(@RequestBody @Valid BookRequest request) {
        logger.info("Request received to add new book: {}", request);
        
        try {
            return ResponseEntity.ok(bookService.addBook(request));
        } catch (Exception e) {
            logger.error("Failed to add book: {}", e.getMessage(), e);
            return ResponseEntity.badRequest().body("Error: " + e.getMessage());
        }
    }
}