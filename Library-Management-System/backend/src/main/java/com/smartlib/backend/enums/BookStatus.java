package com.smartlib.backend.enums;

/**
 * Enum representing the various states of a book borrowing transaction.
 * Used to track the lifecycle of a record in the borrowed_books table.
 */
public enum BookStatus {
    
    /**
     * Indicates the book has been successfully issued to a user 
     * and is currently outside the library.
     */
    ISSUED,

    /**
     * Indicates the book has been returned by the user 
     * and the transaction is closed.
     */
    RETURNED,

    /**
     * Indicates the return deadline has passed and the book 
     * is currently flagged as late.
     */
    OVERDUE
}