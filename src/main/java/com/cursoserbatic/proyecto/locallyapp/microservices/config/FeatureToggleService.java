package com.cursoserbatic.proyecto.locallyapp.microservices.config;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.Optional;

/**
 * Servicio genérico de toggles para microservicios (AI Utils, Chatbot, Router, etc.).
 * Comentario en español: usa base de datos y caché para comprobar si un servicio está habilitado.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class FeatureToggleService {

    private final ServiceConfigRepository serviceConfigRepository;

    @Cacheable(value = "serviceConfig", key = "#serviceName")
    public boolean estaServicioHabilitado(String serviceName) {
        Optional<ServiceConfigEntity> configOpt = serviceConfigRepository.findById(serviceName);
        return configOpt.map(ServiceConfigEntity::isEnabled).orElse(true);
    }

    @CacheEvict(value = "serviceConfig", key = "#serviceName")
    public ServiceConfigEntity alternarServicio(String serviceName, boolean enabled, String modifiedBy) {
        ServiceConfigEntity config = serviceConfigRepository
                .findById(serviceName)
                .orElseGet(() -> {
                    ServiceConfigEntity entity = new ServiceConfigEntity();
                    entity.setServiceName(serviceName);
                    return entity;
                });

        config.setEnabled(enabled);
        config.setLastModified(LocalDateTime.now());
        config.setModifiedBy(modifiedBy);

        ServiceConfigEntity saved = serviceConfigRepository.save(config);
        log.info("Service {} toggled to {}, modifiedBy={}", serviceName, enabled, modifiedBy);
        return saved;
    }
}


