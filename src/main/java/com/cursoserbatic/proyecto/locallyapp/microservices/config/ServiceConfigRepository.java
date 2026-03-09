package com.cursoserbatic.proyecto.locallyapp.microservices.config;

import org.springframework.data.jpa.repository.JpaRepository;

/**
 * Repositorio para configuración de microservicios.
 */
public interface ServiceConfigRepository extends JpaRepository<ServiceConfigEntity, String> {
}


