package com.smartlib.backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.smartlib.backend.entity.College;

/**
 * Data Access Layer for the {@link College} entity.
 * This repository serves as the foundation for multi-tenancy, managing 
 * the educational institutions registered in the SmartLib system.
 */
@Repository
public interface CollegeRepository extends JpaRepository<College, Long> {
    // Basic CRUD operations are inherited from JpaRepository.
    // Custom query methods can be added here as the system scales.
}