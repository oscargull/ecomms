package com.cursoserbatic.proyecto.locallyapp.admin.service;

import com.cursoserbatic.proyecto.locallyapp.admin.model.PlataformaConfigEntity;
import com.cursoserbatic.proyecto.locallyapp.admin.repository.PlataformaConfigRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.Optional;

/**
 * Servicio de configuración de la plataforma para el panel de administración.
 * Gestiona la entidad PlataformaConfigEntity con un único registro global.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class PlataformaConfigService {

    private final PlataformaConfigRepository plataformaConfigRepository;

    public PlataformaConfigEntity obtenerOCrearConfiguracion() {
        Optional<PlataformaConfigEntity> existing = plataformaConfigRepository.findAll().stream().findFirst();
        if (existing.isPresent()) {
            return existing.get();
        }
        PlataformaConfigEntity created = plataformaConfigRepository.save(new PlataformaConfigEntity());
        log.info("Configuración de plataforma creada con valores por defecto, id={}", created.getId());
        return created;
    }

    public PlataformaConfigEntity actualizarConfiguracion(PlataformaConfigEntity incoming) {
        PlataformaConfigEntity current = obtenerOCrearConfiguracion();

        // Actualizar campos de IA/ML solo si vienen en el request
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

        return plataformaConfigRepository.save(current);
    }
}

