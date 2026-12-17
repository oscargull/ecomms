package com.ecomms.app.config;

import com.ecomms.app.common.auth.JwtUtils;
import com.ecomms.app.delivery.service.DeliveryVisibility;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Configuration;
import org.springframework.messaging.Message;
import org.springframework.messaging.MessageChannel;
import org.springframework.messaging.MessageDeliveryException;
import org.springframework.messaging.simp.config.ChannelRegistration;
import org.springframework.messaging.simp.stomp.StompCommand;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.messaging.support.ChannelInterceptor;
import org.springframework.messaging.support.MessageHeaderAccessor;
import org.springframework.security.core.Authentication;
import org.springframework.messaging.simp.config.MessageBrokerRegistry;
import org.springframework.web.socket.config.annotation.EnableWebSocketMessageBroker;
import org.springframework.web.socket.config.annotation.StompEndpointRegistry;
import org.springframework.web.socket.config.annotation.WebSocketMessageBrokerConfigurer;

import java.security.Principal;

/**
 * Configuración de WebSocket para el dashboard de administración en time real y notifications toast.
 * Permite comunicación biaddressal entre el customer React y el server Spring Boot.
 * Soporta messages broadcast (/topic) y messages punto a punto a users específicos (/user/{username}/queue).
 */
@Configuration
@EnableWebSocketMessageBroker
@RequiredArgsConstructor
public class WebSocketConfig implements WebSocketMessageBrokerConfigurer {

    private final JwtUtils jwtUtils;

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

    /**
     * CONNECT: an optional "Authorization: Bearer <jwt>" header sets the session user,
     * so convertAndSendToUser(username, ...) reaches it. No header = guest session.
     * SUBSCRIBE: see maySubscribe. SEND: never.
     */
    @Override
    public void configureClientInboundChannel(ChannelRegistration registration) {
        registration.interceptors(new ChannelInterceptor() {
            @Override
            public Message<?> preSend(Message<?> message, MessageChannel channel) {
                StompHeaderAccessor accessor = MessageHeaderAccessor.getAccessor(message, StompHeaderAccessor.class);
                if (accessor == null) return message;
                if (StompCommand.CONNECT.equals(accessor.getCommand())) {
                    String header = accessor.getFirstNativeHeader("Authorization");
                    if (header != null && header.startsWith("Bearer ")) {
                        try {
                            accessor.setUser(jwtUtils.toAuthentication(header.substring(7)));
                        } catch (RuntimeException invalidOrExpired) {
                            // stays a guest session; HTTP calls will surface the 401
                        }
                    }
                } else if (StompCommand.SUBSCRIBE.equals(accessor.getCommand())) {
                    if (!maySubscribe(accessor.getDestination(), accessor.getUser())) {
                        throw new MessageDeliveryException("Not allowed to subscribe to this destination");
                    }
                } else if (StompCommand.SEND.equals(accessor.getCommand())) {
                    // only the server publishes; otherwise anyone could put fake deliveries on everyone's map
                    throw new MessageDeliveryException("Clients can't send messages");
                }
                return message;
            }
        });
    }

    /**
     * Exact names, not prefixes: the broker takes wildcards, so "/topic/**" would also bring the admin topics.
     */
    static boolean maySubscribe(String destination, Principal user) {
        if ("/topic/deliveries.public".equals(destination)) {
            return true;
        }
        if (destination != null && destination.matches("/user/queue/[\\w.-]+")) {
            return user != null;
        }
        return user instanceof Authentication auth && DeliveryVisibility.isAdmin(auth);
    }
}
