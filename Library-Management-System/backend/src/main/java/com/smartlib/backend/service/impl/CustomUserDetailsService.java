package com.smartlib.backend.service.impl;

import com.smartlib.backend.entity.User;
import com.smartlib.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import java.util.Collections;

/**
 * Custom implementation of Spring Security's UserDetailsService.
 * Responsible for retrieving user authentication data from the database 
 * and mapping it to a format understood by the security context.
 */
@Service
@RequiredArgsConstructor
public class CustomUserDetailsService implements UserDetailsService {

    private final UserRepository userRepository;
    private static final Logger logger = LoggerFactory.getLogger(CustomUserDetailsService.class);

    /**
     * Loads a user from the database based on their email address.
     *
     * @param email The identifier for the user (used as username).
     * @return UserDetails object containing credentials and authorities.
     * @throws UsernameNotFoundException If the user does not exist in the database.
     */
    @Override
    public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException {
        logger.debug("Attempting to load user details for email: {}", email);

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> {
                    logger.error("Authentication failed: User with email {} not found", email);
                    return new UsernameNotFoundException("User not found with email: " + email);
                });

        // Mapping internal User entity to Spring Security's User object.
        // We append "ROLE_" to satisfy the standard Spring Security role-based checks.
        return new org.springframework.security.core.userdetails.User(
                user.getEmail(),
                user.getPassword(),
                Collections.singletonList(new SimpleGrantedAuthority("ROLE_" + user.getRole().name()))
        );
    }
}