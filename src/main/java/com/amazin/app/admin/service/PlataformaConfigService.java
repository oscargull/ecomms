package com.amazin.app.admin.service;

import com.amazin.app.admin.model.PlatformConfigEntity;
import com.amazin.app.admin.repository.PlatformConfigRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.Optional;

/**
 * Service de configuración de la platform para el panel de administración.
 * Gestiona la entity PlatformConfigEntity con un único registration global.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class PlatformConfigService {

    private final PlatformConfigRepository platformConfigRepository;

    public PlatformConfigEntity getOrCreateConfiguration() {
        Optional<PlatformConfigEntity> existing = platformConfigRepository.findAll().stream().findFirst();
        if (existing.isPresent()) {
            return existing.get();
        }
        PlatformConfigEntity created = platformConfigRepository.save(new PlatformConfigEntity());
        log.info("Configuración de platform created con valores por defecto, id={}", created.getId());
        return created;
    }

    public PlatformConfigEntity updateConfiguration(PlatformConfigEntity incoming) {
        PlatformConfigEntity current = getOrCreateConfiguration();

        // Update campos de IA/ML solo si vienen en el request
        if (incoming.getEmbeddingUrl() != null) current.setEmbeddingUrl(incoming.getEmbeddingUrl());
        if (incoming.getEmbeddingThreshold() != null) current.setEmbeddingThreshold(incoming.getEmbeddingThreshold());
        if (incoming.getEmbeddingMaxResults() != null) current.setEmbeddingMaxResults(incoming.getEmbeddingMaxResults());
        if (incoming.getEmbeddingEnabled() != null) current.setEmbeddingEnabled(incoming.getEmbeddingEnabled());

        if (incoming.getChatbotProvider() != null) current.setChatbotProvider(incoming.getChatbotProvider());
        if (incoming.getChatbotModel() != null) current.setChatbotModel(incoming.getChatbotModel());
        if (incoming.getChatbotLocalModel() != null) current.setChatbotLocalModel(incoming.getChatbotLocalModel());
        if (incoming.getChatbotTemperature() != null) current.setChatbotTemperature(incoming.getChatbotTemperature());
        if (incoming.getChatbotMaxTokens() != null) current.setChatbotMaxTokens(incoming.getChatbotMaxTokens());
        if (incoming.getChatbotEnabled() != null) current.setChatbotEnabled(incoming.getChatbotEnabled());

        if (incoming.getRouteUrl() != null) current.setRouteUrl(incoming.getRouteUrl());
        if (incoming.getRouteEnabled() != null) current.setRouteEnabled(incoming.getRouteEnabled());

        return platformConfigRepository.save(current);
    }
}

