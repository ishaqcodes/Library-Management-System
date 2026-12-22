package com.smartlib.backend.service;

import java.util.List;

import com.smartlib.backend.dto.request.BookRequest;
import com.smartlib.backend.entity.Book;

/**
 * Service interface for managing Book operations.
 * Defines the contract for inventory management and multi-tenant book retrieval.
 */
public interface BookService {

    /**
     * Adds a new book to the repository based on the provided request details.
     * * @param request Data transfer object containing book metadata and Admin ID.
     * @return The persisted Book entity.
     */
    Book addBook(BookRequest request);
    
    /**
     * Retrieves a list of books filtered by the user's institution (College).
     * This ensures that users only see data relevant to their specific tenant.
     * * @param userId The unique identifier of the user requesting the data.
     * @return A list of books belonging to the user's college.
     */
    List<Book> getAllBooks(Long userId);
    
    /**
     * Retrieves all books across all colleges in the system.
     * Primarily used for Super Admin reporting or global analytics.
     * * @return A list of all books stored in the database.
     */
    List<Book> getAllBooks();
}