package com.smartlib.backend.dto.request;

import lombok.Data;

/**
 * Data Transfer Object (DTO) for book issuance requests.
 * Captures the necessary details to process a book loan transaction.
 */
@Data
public class IssueBookRequest {

    /**
     * The unique identifier of the student borrowing the book.
     */
    private Long userId;

    /**
     * The unique identifier of the book being borrowed.
     */
    private Long bookId;

    /**
     * The requested loan duration in days.
     * Used to calculate the expected return date dynamically.
     */
    private Integer days;
}