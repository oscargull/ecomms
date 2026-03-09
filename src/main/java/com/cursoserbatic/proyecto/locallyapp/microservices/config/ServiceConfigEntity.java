package com.cursoserbatic.proyecto.locallyapp.microservices.config;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

/**
 * Configuración genérica de microservicios internos (AI Utils, Chatbot, Router, etc.).
 * Comentario en español: permite habilitar/deshabilitar servicios sin reinicio y guardar metadatos.
 */
@Entity
@Table(name = "service_config")
@Getter
@Setter
@NoArgsConstructor
public class ServiceConfigEntity {

    @Id
    @Column(name = "service_name", length = 64, nullable = false)
    private String serviceName;

    @Column(name = "enabled", nullable = false)
    private boolean enabled = true;

    @Column(name = "last_modified")
    private LocalDateTime lastModified;

    @Column(name = "modified_by", length = 100)
    private String modifiedBy;

    // Comentario en español: URL base opcional del microservicio (p.ej. http://localhost:8002).
    @Column(name = "base_url", length = 255)
    private String baseUrl;

    // Comentario en español: campo JSON/Texto para metadatos adicionales (p.ej. modelo, thresholds, etc.).
    @Column(name = "metadata_json", columnDefinition = "TEXT")
    private String metadataJson;
}


