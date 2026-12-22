package com.smartlib.backend.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

/**
 * General application configuration class.
 * This class is responsible for defining common beans used across the application.
 */
@Configuration
public class AppConfig {

    /**
     * Configures the PasswordEncoder bean using BCrypt hashing.
     * <p>
     * Note: This is defined here instead of SecurityConfig to prevent 
     * circular dependency cycles between SecurityConfig and AuthService.
     * </p>
     *
     * @return A new instance of BCryptPasswordEncoder.
     */
    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }
}