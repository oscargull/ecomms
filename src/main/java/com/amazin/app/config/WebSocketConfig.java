package com.amazin.app.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.messaging.simp.config.MessageBrokerRegistry;
import org.springframework.web.socket.config.annotation.EnableWebSocketMessageBroker;
import org.springframework.web.socket.config.annotation.StompEndpointRegistry;
import org.springframework.web.socket.config.annotation.WebSocketMessageBrokerConfigurer;

/**
 * Configuración de WebSocket para el dashboard de administración en time real y notifications toast.
 * Permite comunicación biaddressal entre el customer React y el server Spring Boot.
 * Soporta messages broadcast (/topic) y messages punto a punto a users específicos (/user/{username}/queue).
 */
@Configuration
@EnableWebSocketMessageBroker
public class WebSocketConfig implements WebSocketMessageBrokerConfigurer {

    /**
     * Configura el broker de messages simple.
     * - /topic: para broadcasting (all los customers suscritos)
     * - /queue: para messages punto a punto
     * - /user: prefijo para messages a users específicos (Spring agrega automáticamente /queue)
     * - /app: prefijo para messages enviados desde el customer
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

