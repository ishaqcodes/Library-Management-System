package com.smartlib.backend.entity;

import java.time.LocalDate;

import com.smartlib.backend.enums.BookStatus;

import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Entity representing a book circulation record (Borrowing transaction).
 * It tracks the relationship between a book and a user, including key dates,
 * transaction status, and any applicable penalties.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "borrowed_books")
public class BorrowedBook {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /**
     * The specific book being borrowed.
     */
    @ManyToOne
    @JoinColumn(name = "book_id", nullable = false)
    private Book book;

    /**
     * The student (user) who has borrowed the book.
     */
    @ManyToOne
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    /**
     * The date on which the book was officially issued.
     */
    private LocalDate issueDate;
    
    /**
     * The deadline for returning the book without incurring a fine.
     */
    private LocalDate expectedReturnDate;
    
    /**
     * The actual date the book was returned to the library.
     * Remains null until the book is checked back in.
     */
    private LocalDate actualReturnDate;

    /**
     * Current state of the borrowing transaction (e.g., ISSUED, RETURNED).
     */
    @Enumerated(EnumType.STRING)
    private BookStatus status;

    /**
     * Total fine amount accrued if the book is returned after the expected date.
     */
    private Double fineAmount;
}