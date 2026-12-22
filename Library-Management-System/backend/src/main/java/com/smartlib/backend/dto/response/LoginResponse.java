package com.smartlib.backend.dto.response;

import lombok.Builder;
import lombok.Data;

/**
 * Data Transfer Object (DTO) sent to the client upon successful authentication.
 * Contains user profile summary and the security token required for authorized requests.
 */
@Data
@Builder
public class LoginResponse {

    /**
     * Unique identifier of the authenticated user.
     * Essential for client-side state management and personalized API calls.
     */
    private Long id;

    /**
     * Full name of the user to be displayed on the UI.
     */
    private String name;

    /**
     * Registered email address of the user.
     */
    private String email;

    /**
     * Designated role of the user (e.g., ADMIN, USER).
     * Used for role-based access control (RBAC) on the frontend.
     */
    private String role;

    /**
     * JSON Web Token (JWT) issued for session authorization.
     * Must be included in the 'Authorization' header as a Bearer token.
     */
    private String token;
}