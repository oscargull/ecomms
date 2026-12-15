package com.ecomms.app.microservices.chatbot;

import com.ecomms.app.microservices.config.ServiceConfigEntity;
import com.ecomms.app.microservices.config.ServiceConfigRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.Optional;

/**
 * Configuración específica para el microservice de Chatbot.
 */
@Service
@RequiredArgsConstructor
public class ChatbotConfig {

    public static final String SERVICE_NAME = "CHATBOT";

    private final ServiceConfigRepository serviceConfigRepository;

    public ServiceConfigEntity getOrCreate() {
        Optional<ServiceConfigEntity> existing = serviceConfigRepository.findById(SERVICE_NAME);
        return existing.orElseGet(() -> {
            ServiceConfigEntity entity = new ServiceConfigEntity();
            entity.setServiceName(SERVICE_NAME);
            entity.setEnabled(true);
            return serviceConfigRepository.save(entity);
        });
    }
}


