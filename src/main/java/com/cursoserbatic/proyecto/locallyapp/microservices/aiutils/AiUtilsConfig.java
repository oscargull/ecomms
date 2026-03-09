package com.cursoserbatic.proyecto.locallyapp.microservices.aiutils;

import com.cursoserbatic.proyecto.locallyapp.microservices.config.ServiceConfigEntity;
import com.cursoserbatic.proyecto.locallyapp.microservices.config.ServiceConfigRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.util.Optional;

/**
 * Configuración específica para el microservicio AI Utils (embeddings + embellecimiento).
 * Comentario en español: se apoya en ServiceConfigEntity para datos dinámicos.
 */
@Service
@RequiredArgsConstructor
public class AiUtilsConfig {

    public static final String SERVICE_NAME = "AI_UTILS";

    private final ServiceConfigRepository serviceConfigRepository;

    @Value("${embedding.service.url}")
    private String embeddingServiceUrl;

    public ServiceConfigEntity obtenerOCrear() {
        Optional<ServiceConfigEntity> existing = serviceConfigRepository.findById(SERVICE_NAME);
        return existing.orElseGet(() -> {
            ServiceConfigEntity entity = new ServiceConfigEntity();
            entity.setServiceName(SERVICE_NAME);
            entity.setEnabled(true);
            entity.setBaseUrl(embeddingServiceUrl);
            return serviceConfigRepository.save(entity);
        });
    }
}


