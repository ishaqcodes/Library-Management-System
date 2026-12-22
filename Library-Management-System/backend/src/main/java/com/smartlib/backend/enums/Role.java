package com.smartlib.backend.enums;

/**
 * Enum defining the access levels and permissions within the SmartLib system.
 * Used by Spring Security to enforce Role-Based Access Control (RBAC).
 */
public enum Role {
    
    /**
     * System-wide administrator with authority to manage colleges 
     * and high-level infrastructure settings.
     */
    SUPER_ADMIN,

    /**
     * College-level administrator (Librarian) responsible for managing 
     * books, students, and circulation within a specific institution.
     */
    ADMIN,

    /**
     * Regular student user with permissions to browse books 
     * and view their personal borrowing history.
     */
    USER
}