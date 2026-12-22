package com.smartlib.backend.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.smartlib.backend.entity.College;
import com.smartlib.backend.entity.User;
import com.smartlib.backend.enums.Role;

/**
 * Data Access Layer for the {@link User} entity.
 * Handles operations related to authentication, account validation, 
 * and institutional user management.
 */
public interface UserRepository extends JpaRepository<User, Long> {
    
    /**
     * Retrieves a user by their unique email address.
     * Primary method used for the authentication process.
     *
     * @param email User's registered email.
     * @return An Optional containing the User if found.
     */
    Optional<User> findByEmail(String email);
    
    /**
     * Checks if an email is already registered in the system.
     * Used for validation during the registration workflow.
     */
    boolean existsByEmail(String email);

    /**
     * Retrieves users based on their security role.
     * Useful for global administrative tasks.
     */
    List<User> findByRole(Role role);

    /**
     * Counts users within a specific college that hold a specific role.
     * Typically used to calculate total student count for dashboard statistics.
     *
     * @param college The institution context.
     * @param role The role to filter by (e.g., Role.USER).
     * @return The total count of matching users.
     */
    long countByCollegeAndRole(College college, Role role);

    /**
     * Retrieves a list of users belonging to a specific college and role.
     * Essential for college admins to manage their specific student directory.
     *
     * @param college The college entity for data isolation.
     * @param role The security role (e.g., USER).
     * @return A list of users within the specified criteria.
     */
    List<User> findByCollegeAndRole(College college, Role role);
}