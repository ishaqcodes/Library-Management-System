package com.smartlib.backend.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.lang.NonNull;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

/**
 * Global Web Configuration.
 * This class configures standard Web MVC settings, specifically Cross-Origin Resource Sharing (CORS),
 * to enable communication between the React frontend and the Spring Boot backend.
 */
@Configuration
public class WebConfig {

    /**
     * Defines the CORS configuration bean.
     * Specifies allowed origins, methods, and headers for incoming requests.
     *
     * @return A WebMvcConfigurer instance with custom CORS mappings.
     */
    @Bean
    public WebMvcConfigurer corsConfigurer() {
        return new WebMvcConfigurer() {
            @Override
            public void addCorsMappings(@NonNull CorsRegistry registry) {
                registry.addMapping("/**") // Apply to all application endpoints
                        .allowedOrigins("http://localhost:5173") // Whitelist the React Frontend URL
                        .allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS") // Allowed HTTP Verbs
                        .allowedHeaders("*") // Permit all headers
                        .allowCredentials(true); // Allow credentials (cookies/auth headers)
            }
        };
    }
}