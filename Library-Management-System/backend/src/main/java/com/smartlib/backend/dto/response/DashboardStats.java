package com.smartlib.backend.dto.response;

import lombok.Builder;
import lombok.Data;

/**
 * Data Transfer Object (DTO) for returning high-level dashboard metrics.
 * This object aggregates counts for books, students, and circulation status 
 * to be displayed on the administrative overview page.
 */
@Data
@Builder
public class DashboardStats {

    /**
     * The total number of unique book records available in the library inventory.
     */
    private long totalBooks;

    /**
     * The total count of registered students (Users with ROLE_USER).
     */
    private long totalStudents;

    /**
     * The count of books that are currently issued and have not yet been returned.
     */
    private long issuedBooks;
}