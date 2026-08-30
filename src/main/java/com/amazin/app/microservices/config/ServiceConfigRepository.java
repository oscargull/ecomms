package com.amazin.app.microservices.config;

import org.springframework.data.jpa.repository.JpaRepository;

/**
 * Repository para configuración de microservices.
 */
public interface ServiceConfigRepository extends JpaRepository<ServiceConfigEntity, String> {
}


