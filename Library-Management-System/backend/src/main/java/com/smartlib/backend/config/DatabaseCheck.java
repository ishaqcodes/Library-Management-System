package com.smartlib.backend.config;

import java.sql.Connection;

import javax.sql.DataSource;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * Configuration class to verify database connectivity upon application startup.
 * It checks the connection status and logs the database type (e.g., PostgreSQL or H2).
 */
@Configuration
public class DatabaseCheck {

    private static final Logger logger = LoggerFactory.getLogger(DatabaseCheck.class);

    @Bean
    public CommandLineRunner testDatabaseConnection(DataSource dataSource) {
        return args -> {
            try (Connection connection = dataSource.getConnection()) {
                logger.info("=========================================");
                logger.info("DATABASE CONNECTION CHECK");
                logger.info("=========================================");
                
                logger.info("Status: Connected");
                logger.info("URL: {}", connection.getMetaData().getURL());
                logger.info("Username: {}", connection.getMetaData().getUserName());
                
                // Identify Database Product
                String dbProductName = connection.getMetaData().getDatabaseProductName();
                logger.info("Database Type: {}", dbProductName);
                
                if (dbProductName.toLowerCase().contains("h2")) {
                    logger.warn("ALERT: The application is currently using H2 (In-Memory Database).");
                    logger.warn("If this is a production environment, please verify your application.properties configuration.");
                } else {
                    logger.info("Configuration Check: PostgreSQL detected successfully.");
                }
                
                logger.info("=========================================");

            } catch (Exception e) {
                logger.error("CRITICAL: Failed to establish database connection.", e);
            }
        };
    }
}