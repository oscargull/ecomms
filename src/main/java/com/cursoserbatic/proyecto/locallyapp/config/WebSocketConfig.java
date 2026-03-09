package com.cursoserbatic.proyecto.locallyapp.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.messaging.simp.config.MessageBrokerRegistry;
import org.springframework.web.socket.config.annotation.EnableWebSocketMessageBroker;
import org.springframework.web.socket.config.annotation.StompEndpointRegistry;
import org.springframework.web.socket.config.annotation.WebSocketMessageBrokerConfigurer;

/**
 * Configuración de WebSocket para el dashboard de administración en tiempo real y notificaciones toast.
 * Permite comunicación bidireccional entre el cliente React y el servidor Spring Boot.
 * Soporta mensajes broadcast (/topic) y mensajes punto a punto a usuarios específicos (/user/{username}/queue).
 */
@Configuration
@EnableWebSocketMessageBroker
public class WebSocketConfig implements WebSocketMessageBrokerConfigurer {

    /**
     * Configura el broker de mensajes simple.
     * - /topic: para broadcasting (todos los clientes suscritos)
     * - /queue: para mensajes punto a punto
     * - /user: prefijo para mensajes a usuarios específicos (Spring agrega automáticamente /queue)
     * - /app: prefijo para mensajes enviados desde el cliente
     */
    @Override
    public void configureMessageBroker(MessageBrokerRegistry config) {
        config.enableSimpleBroker("/topic", "/queue");
        config.setUserDestinationPrefix("/user");
        config.setApplicationDestinationPrefixes("/app");
    }

    /**
     * Registra el endpoint STOMP para conexiones WebSocket.
     * Permite conexiones desde cualquier origen (configurado para desarrollo).
     * En producción, debería restringirse a dominios específicos.
     */
    @Override
    public void registerStompEndpoints(StompEndpointRegistry registry) {
        registry.addEndpoint("/ws")
                .setAllowedOriginPatterns("*")
                .withSockJS();
    }
}

