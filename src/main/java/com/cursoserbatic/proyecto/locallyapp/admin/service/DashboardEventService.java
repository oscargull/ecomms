package com.cursoserbatic.proyecto.locallyapp.admin.service;

import com.cursoserbatic.proyecto.locallyapp.common.redis.RedisService;
import jakarta.annotation.PostConstruct;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.connection.Message;
import org.springframework.data.redis.connection.MessageListener;
import org.springframework.data.redis.listener.ChannelTopic;
import org.springframework.data.redis.listener.RedisMessageListenerContainer;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.Map;

// servicio para publicar eventos del dashboard en tiempo real
// utiliza Redis para almacenar historial y WebSocket para notificaciones en vivo
@Service
@RequiredArgsConstructor
@Slf4j
public class DashboardEventService {

    private final RedisService redisService;
    private final SimpMessagingTemplate messagingTemplate;
    private final RedisMessageListenerContainer redisContainer;

    // publica un evento en Redis y lo envía a través de WebSocket
    public void publicarEvento(String eventType, Object data) {
        try {
            // almacenar en Redis para historial (24 horas de TTL) y publicar en canal
            redisService.almacenarYPublicarEvento("dashboard:events:", "dashboard:events", eventType, data, 86400);

            // enviar directamente a través de WebSocket
            Map<String, Object> event = redisService.crearEvento(eventType, data);
            messagingTemplate.convertAndSend("/topic/dashboard", event);
            log.info("🌐 Evento enviado por WebSocket a '/topic/dashboard' - Tipo: {} - Datos: {}", eventType, data);
        } catch (Exception e) {
            log.error("❌ Error al publicar evento del dashboard", e);
        }
    }

    // publica evento de inicio de sesión de usuario
    public void userLoggedIn(String userId, String username, String ip) {
        Map<String, Object> data = new HashMap<>();
        data.put("userId", userId);
        data.put("username", username);
        data.put("ip", ip);
        publicarEvento("USER_LOGIN", data);
    }

    // publica evento de creación de pedido (pedido de negocio a proveedor)
    public void orderCreated(String orderId, String negocioName, double amount) {
        Map<String, Object> data = new HashMap<>();
        data.put("orderId", orderId);
        data.put("negocioName", negocioName);
        data.put("amount", amount);
        publicarEvento("ORDER_CREATED", data);
    }

    // publica evento de compra creada (cliente realizó un pedido)
    public void compraCreated(String compraId, String clienteName, double amount) {
        Map<String, Object> data = new HashMap<>();
        data.put("compraId", compraId);
        data.put("clienteName", clienteName);
        data.put("amount", amount);
        publicarEvento("COMPRA_CREATED", data);
    }

    // publica evento de pedido entregado
    public void orderDelivered(String orderId, double amount) {
        Map<String, Object> data = new HashMap<>();
        data.put("orderId", orderId);
        data.put("amount", amount);
        publicarEvento("ORDER_DELIVERED", data);
    }

    // publica evento de registro de nuevo usuario
    public void userRegistered(String userId, String username) {
        Map<String, Object> data = new HashMap<>();
        data.put("userId", userId);
        data.put("username", username);
        publicarEvento("USER_REGISTERED", data);
    }

    // publica evento de nuevo negocio pendiente de aprobación
    public void businessPendingApproval(String businessId, String businessName) {
        Map<String, Object> data = new HashMap<>();
        data.put("businessId", businessId);
        data.put("businessName", businessName);
        publicarEvento("BUSINESS_PENDING", data);
    }

    // publica evento de error en el sistema
    public void errorOccurred(String service, String error) {
        Map<String, Object> data = new HashMap<>();
        data.put("service", service);
        data.put("error", error);
        publicarEvento("ERROR", data);
    }

    // publica evento de negocio aprobado
    public void businessApproved(String businessId, String businessName) {
        Map<String, Object> data = new HashMap<>();
        data.put("businessId", businessId);
        data.put("businessName", businessName);
        publicarEvento("BUSINESS_APPROVED", data);
    }

    // inicializa la suscripción a eventos de Redis y los reenvía a través de WebSocket
    // permite que múltiples instancias de la aplicación compartan eventos del dashboard
    @PostConstruct
    public void suscribirseAEventosDashboard() {
        try {
            redisContainer.addMessageListener(new MessageListener() {
                @Override
                public void onMessage(Message message, byte[] pattern) {
                    try {
                        String channel = new String(message.getChannel(), StandardCharsets.UTF_8);
                        String body = new String(message.getBody(), StandardCharsets.UTF_8);

                        log.info("📨 Mensaje recibido del canal Redis '{}': {}", channel, body);

                        // Crear mensaje para WebSocket
                        Map<String, Object> wsMessage = new HashMap<>();
                        wsMessage.put("channel", channel);
                        wsMessage.put("data", body);

                        // Enviar a todos los clientes suscritos al dashboard
                        messagingTemplate.convertAndSend("/topic/dashboard", wsMessage);

                        log.info("🔄 Evento Redis reenviado a WebSocket '/topic/dashboard' - Canal: {} - Body: {}", channel, body);
                    } catch (Exception e) {
                        log.error("❌ Error al procesar mensaje Redis", e);
                    }
                }
            }, new ChannelTopic("dashboard:events"));

            log.info("Suscripción a eventos Redis del dashboard iniciada");
        } catch (Exception e) {
            log.error("Error al suscribirse a eventos Redis del dashboard", e);
        }
    }
}

