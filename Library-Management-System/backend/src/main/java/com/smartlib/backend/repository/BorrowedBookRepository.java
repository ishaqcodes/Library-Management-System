package com.smartlib.backend.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.smartlib.backend.entity.BorrowedBook;
import com.smartlib.backend.entity.College;
import com.smartlib.backend.entity.User;

/**
 * Data Access Layer for the {@link BorrowedBook} entity.
 * Handles database operations for book circulation, including active loans 
 * and college-specific circulation records.
 */
public interface BorrowedBookRepository extends JpaRepository<BorrowedBook, Long> {
    
    /**
     * Retrieves all active issued books for a specific user.
     * A record is considered active if the actualReturnDate is null.
     *
     * @param user The borrower entity.
     * @return A list of BorrowedBook records that are currently with the user.
     */
    List<BorrowedBook> findByUserAndActualReturnDateIsNull(User user);

    /**
     * Counts the number of books currently issued within a specific college.
     * Primarily used for generating real-time dashboard statistics.
     *
     * @param college The college entity to scope the count.
     * @return Total count of active book loans for the given college.
     */
    long countByUser_CollegeAndActualReturnDateIsNull(College college);
    
    /**
     * Retrieves all book circulation records belonging to a specific college.
     * This ensures administrators only view records relevant to their institution.
     *
     * @param collegeId The unique identifier of the college.
     * @return A list of all borrowed book records for the specified college.
     */
    List<BorrowedBook> findByUser_College_Id(Long collegeId);
}