package com.smartlib.backend.dto.request;

import lombok.Data;

/**
 * Data Transfer Object (DTO) for handling Book creation requests.
 * Encapsulates the details required to add a new book to the library inventory.
 */
@Data
public class BookRequest {

    private String title;
    private String author;
    private String isbn;
    private String category;
    private String coverImage;
    private int totalCopies;
    
    /**
     * The ID of the User (Administrator) performing this action.
     * This is strictly required to associate the new book with the correct College.
     */
    private Long userId;
}