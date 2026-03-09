package com.cursoserbatic.proyecto.locallyapp.microservices.router;

import com.cursoserbatic.proyecto.locallyapp.microservices.config.ServiceConfigEntity;
import com.cursoserbatic.proyecto.locallyapp.microservices.config.ServiceConfigRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.Optional;

/**
 * Configuración específica para el optimizador de rutas.
 */
@Service
@RequiredArgsConstructor
public class RouterConfig {

    public static final String SERVICE_NAME = "ROUTER";

    private final ServiceConfigRepository serviceConfigRepository;

    public ServiceConfigEntity obtenerOCrear() {
        Optional<ServiceConfigEntity> existing = serviceConfigRepository.findById(SERVICE_NAME);
        return existing.orElseGet(() -> {
            ServiceConfigEntity entity = new ServiceConfigEntity();
            entity.setServiceName(SERVICE_NAME);
            entity.setEnabled(false);
            return serviceConfigRepository.save(entity);
        });
    }
}


