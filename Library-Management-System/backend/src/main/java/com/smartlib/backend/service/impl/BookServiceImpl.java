package com.smartlib.backend.service.impl;

import java.util.Collections;
import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.smartlib.backend.dto.request.BookRequest;
import com.smartlib.backend.entity.Book;
import com.smartlib.backend.entity.User;
import com.smartlib.backend.repository.BookRepository;
import com.smartlib.backend.repository.UserRepository;
import com.smartlib.backend.service.BookService;

import lombok.RequiredArgsConstructor;

/**
 * Implementation of the Book Service.
 * Handles book inventory management with institutional data isolation.
 */
@Service
@RequiredArgsConstructor
public class BookServiceImpl implements BookService {

    private final BookRepository bookRepository;
    private final UserRepository userRepository;
    private static final Logger logger = LoggerFactory.getLogger(BookServiceImpl.class);

    /**
     * Adds a new book to the library system.
     * Performs duplicate checks based on ISBN and associates the book with 
     * the Administrator's specific college.
     *
     * @param request The book details and the ID of the performing Admin.
     * @return The persisted Book entity.
     * @throws RuntimeException if ISBN exists or Admin is not associated with a college.
     */
    @Override
    @Transactional
    public Book addBook(BookRequest request) {
        logger.info("Initiating request to add book: '{}'", request.getTitle());

        // 1. Validate Admin Context
        User admin = userRepository.findById(request.getUserId())
                .orElseThrow(() -> new RuntimeException("Administrator not found with ID: " + request.getUserId()));

        if (admin.getCollege() == null) {
            logger.error("Unauthorized operation: Admin {} is not assigned to any college.", admin.getEmail());
            throw new RuntimeException("This Admin is not assigned to any College!");
        }

        // 2. Duplicate Check (ISBN)
        boolean exists = bookRepository.findByIsbn(request.getIsbn()).isPresent();
        if (exists) {
            logger.warn("Duplicate entry attempt: ISBN '{}' already exists in the database.", request.getIsbn());
            throw new RuntimeException("Book with this ISBN already exists!");
        }

        // 3. Construct and Persist Entity
        Book book = Book.builder()
                .title(request.getTitle())
                .author(request.getAuthor())
                .isbn(request.getIsbn())
                .category(request.getCategory())
                .coverImage(request.getCoverImage())
                .totalCopies(request.getTotalCopies())
                .availableCopies(request.getTotalCopies())
                .college(admin.getCollege()) 
                .build();

        logger.info("Successfully registered book '{}' for college: {}", book.getTitle(), admin.getCollege().getName());
        return bookRepository.save(book);
    }

    /**
     * Retrieves all books filtered by the user's college.
     * This ensures that students and admins only see books belonging to their institution.
     *
     * @param userId The ID of the user requesting the list.
     * @return A list of books scoped to the user's college.
     */
    @Override
    public List<Book> getAllBooks(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found with ID: " + userId));

        if (user.getCollege() != null) {
            logger.debug("Fetching books for user '{}' under college ID: {}", user.getEmail(), user.getCollege().getId());
            return bookRepository.findByCollege(user.getCollege());
        }
        
        // Return empty if user is not associated with any college (e.g., pending setup)
        return Collections.emptyList();
    }

    /**
     * Retrieves all books globally. 
     * Usage should be restricted to Super Admin contexts.
     */
    @Override
    public List<Book> getAllBooks() {
        return bookRepository.findAll();
    }
}