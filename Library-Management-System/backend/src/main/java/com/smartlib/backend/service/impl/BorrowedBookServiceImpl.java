package com.smartlib.backend.service.impl;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.smartlib.backend.dto.request.IssueBookRequest;
import com.smartlib.backend.entity.Book;
import com.smartlib.backend.entity.BorrowedBook;
import com.smartlib.backend.entity.User;
import com.smartlib.backend.enums.BookStatus;
import com.smartlib.backend.repository.BookRepository;
import com.smartlib.backend.repository.BorrowedBookRepository;
import com.smartlib.backend.repository.UserRepository;
import com.smartlib.backend.service.BorrowedBookService;

import lombok.RequiredArgsConstructor;

/**
 * Implementation of the Borrowed Book Service.
 * Manages the full lifecycle of book circulation, including issuance, 
 * returns, fine assessment, and inventory adjustments.
 */
@Service
@RequiredArgsConstructor
public class BorrowedBookServiceImpl implements BorrowedBookService {

    private final BorrowedBookRepository borrowedBookRepository;
    private final BookRepository bookRepository;
    private final UserRepository userRepository;

    private static final Logger logger = LoggerFactory.getLogger(BorrowedBookServiceImpl.class);
    private static final double FINE_PER_DAY = 5.0; 

    /**
     * Issues a book to a user and updates library inventory.
     *
     * @param request The issuance request containing User ID, Book ID, and duration.
     * @return The persisted BorrowedBook record.
     */
    @Override
    @Transactional
    public BorrowedBook issueBook(IssueBookRequest request) {
        logger.info("Processing book issuance: BookID {} to UserID {}", request.getBookId(), request.getUserId());

        // 1. Asset Validation
        Book book = bookRepository.findById(request.getBookId())
                .orElseThrow(() -> new RuntimeException("Book not found with ID: " + request.getBookId()));

        if (book.getAvailableCopies() <= 0) {
            logger.warn("Issuance failed: No copies available for book '{}'", book.getTitle());
            throw new RuntimeException("Book is currently out of stock!");
        }

        // 2. User Validation
        User user = userRepository.findById(request.getUserId())
                .orElseThrow(() -> new RuntimeException("User not found with ID: " + request.getUserId()));

        // 3. Date & Duration Logic
        LocalDate today = LocalDate.now();
        Integer requestedDays = request.getDays();
        int daysToIssue = (requestedDays != null && requestedDays > 0) ? requestedDays : 7;
        LocalDate dueDate = today.plusDays(daysToIssue);

        // 4. Create Borrow Record
        BorrowedBook borrowedBook = BorrowedBook.builder()
                .book(book)
                .user(user)
                .status(BookStatus.ISSUED)
                .issueDate(today)
                .expectedReturnDate(dueDate)
                .fineAmount(0.0)
                .build();

        // 5. Update Inventory (Atomic via @Transactional)
        book.setAvailableCopies(book.getAvailableCopies() - 1);
        bookRepository.save(book);

        logger.info("Book '{}' issued successfully. Due date: {}", book.getTitle(), dueDate);
        return borrowedBookRepository.save(borrowedBook);
    }

    /**
     * Processes the return of a book and calculates fines if applicable.
     *
     * @param borrowedBookId The ID of the transaction record.
     * @return The updated BorrowedBook record.
     */
    @Override
    @Transactional
    public BorrowedBook returnBook(Long borrowedBookId) {
        logger.info("Processing book return for Transaction ID: {}", borrowedBookId);

        BorrowedBook borrowedBook = borrowedBookRepository.findById(borrowedBookId)
                .orElseThrow(() -> new RuntimeException("Circulation record not found."));

        if (borrowedBook.getStatus() == BookStatus.RETURNED) {
            throw new RuntimeException("Conflict: This book has already been marked as returned.");
        }

        LocalDate returnDate = LocalDate.now();
        double fine = 0.0;

        // Fine Calculation Logic
        if (returnDate.isAfter(borrowedBook.getExpectedReturnDate())) {
            long daysLate = ChronoUnit.DAYS.between(borrowedBook.getExpectedReturnDate(), returnDate);
            fine = daysLate * FINE_PER_DAY;
            logger.info("Fine calculated for Transaction {}: {} units (Days late: {})", borrowedBookId, fine, daysLate);
        }

        // Update Record Status
        borrowedBook.setStatus(BookStatus.RETURNED);
        borrowedBook.setActualReturnDate(returnDate);
        borrowedBook.setFineAmount(fine);

        // Update Inventory (+1)
        Book book = borrowedBook.getBook();
        book.setAvailableCopies(book.getAvailableCopies() + 1);
        bookRepository.save(book);

        logger.info("Book '{}' returned successfully by User: {}", book.getTitle(), borrowedBook.getUser().getEmail());
        return borrowedBookRepository.save(borrowedBook);
    }

    /**
     * Retrieves all active and historical issued books for a specific college admin.
     * Implements data isolation based on college context.
     */
    @Override
    public List<BorrowedBook> getIssuedBooks(Long adminId) {
        User admin = userRepository.findById(adminId)
                .orElseThrow(() -> new RuntimeException("Admin context not found."));

        if (admin.getCollege() == null) {
            throw new RuntimeException("Admin is not associated with any college.");
        }

        return borrowedBookRepository.findByUser_College_Id(admin.getCollege().getId());
    }

    /**
     * Retrieves currently active borrowings for a specific user.
     */
    @Override
    public List<BorrowedBook> getMyBorrowedBooks(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found."));
        return borrowedBookRepository.findByUserAndActualReturnDateIsNull(user);
    }
}