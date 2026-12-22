package com.smartlib.backend.service;

import java.util.List;

import com.smartlib.backend.dto.request.IssueBookRequest;
import com.smartlib.backend.entity.BorrowedBook;

/**
 * Service interface for managing book circulation.
 * Provides the contract for issuing books, processing returns, 
 * and retrieving circulation history with college-level data isolation.
 */
public interface BorrowedBookService {
    
    /**
     * Creates a new borrowing record and updates book inventory.
     * * @param request The data transfer object containing Book ID, User ID, and duration.
     * @return The newly created {@link BorrowedBook} entity.
     */
    BorrowedBook issueBook(IssueBookRequest request);
    
    /**
     * Processes the return of a borrowed book and calculates any applicable fines.
     * * @param borrowedBookId The unique identifier of the circulation record.
     * @return The updated {@link BorrowedBook} entity with return status and fine details.
     */
    BorrowedBook returnBook(Long borrowedBookId);
    
    /**
     * Retrieves all books currently or previously issued within a specific college.
     * This method ensures that admins only see records relevant to their institution.
     * * @param adminId The ID of the administrator requesting the records.
     * @return A list of issued books associated with the admin's college.
     */
    List<BorrowedBook> getIssuedBooks(Long adminId);
    
    /**
     * Retrieves the borrowing history for a specific student/user.
     * * @param userId The unique identifier of the user.
     * @return A list of all borrowing records associated with the user.
     */
    List<BorrowedBook> getMyBorrowedBooks(Long userId);
}