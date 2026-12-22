package com.smartlib.backend.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.smartlib.backend.entity.Book;
import com.smartlib.backend.entity.College;

/**
 * Data Access Layer for the {@link Book} entity.
 * Provides abstraction for database operations involving library inventory management.
 */
public interface BookRepository extends JpaRepository<Book, Long> {

    /**
     * Retrieves a book based on its unique ISBN.
     * * @param isbn The International Standard Book Number.
     * @return An Optional containing the book if found.
     */
    Optional<Book> findByIsbn(String isbn);

    /**
     * Retrieves all books associated with a specific college.
     * This method is critical for enforcing multi-tenant data isolation.
     *
     * @param college The college entity to filter books.
     * @return A list of books belonging to the specified institution.
     */
    List<Book> findByCollege(College college);

    /**
     * Counts the total number of books registered under a specific college.
     * Utilized for administrative dashboard analytics.
     *
     * @param college The college context.
     * @return Total count of books for the given college.
     */
    long countByCollege(College college);
}