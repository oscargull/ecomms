package com.cursoserbatic.proyecto.locallyapp.microservices.chatbot;

import com.cursoserbatic.proyecto.locallyapp.microservices.config.ServiceConfigEntity;
import com.cursoserbatic.proyecto.locallyapp.microservices.config.ServiceConfigRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.Optional;

/**
 * Configuración específica para el microservicio de Chatbot.
 */
@Service
@RequiredArgsConstructor
public class ChatbotConfig {

    public static final String SERVICE_NAME = "CHATBOT";

    private final ServiceConfigRepository serviceConfigRepository;

    public ServiceConfigEntity obtenerOCrear() {
        Optional<ServiceConfigEntity> existing = serviceConfigRepository.findById(SERVICE_NAME);
        return existing.orElseGet(() -> {
            ServiceConfigEntity entity = new ServiceConfigEntity();
            entity.setServiceName(SERVICE_NAME);
            entity.setEnabled(true);
            return serviceConfigRepository.save(entity);
        });
    }
}


