package com.ecomms.app.admin.service;

import com.ecomms.app.common.redis.RedisService;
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

// service para publish eventos del dashboard en time real
// utiliza Redis para almacenar historial y WebSocket para notifications en vivo
@Service
@RequiredArgsConstructor
@Slf4j
public class DashboardEventService {

    private final RedisService redisService;
    private final SimpMessagingTemplate messagingTemplate;
    private final RedisMessageListenerContainer redisContainer;

    // publica un evento en Redis y lo envía a través de WebSocket
    public void publishEvento(String eventType, Object data) {
        try {
            // almacenar en Redis para historial (24 horas de TTL) y publish en canal
            redisService.almacenarYPublishEvento("dashboard:events:", "dashboard:events", eventType, data, 86400);

            // send directamente a través de WebSocket
            Map<String, Object> event = redisService.createEvento(eventType, data);
            messagingTemplate.convertAndSend("/topic/dashboard", event);
            log.info("🌐 Evento enviado por WebSocket a '/topic/dashboard' - Type: {} - Datos: {}", eventType, data);
        } catch (Exception e) {
            log.error("❌ Failed to publish evento del dashboard", e);
        }
    }

    // publica evento de inicio de sesión de user
    public void userLoggedIn(String userId, String username, String ip) {
        Map<String, Object> data = new HashMap<>();
        data.put("userId", userId);
        data.put("username", username);
        data.put("ip", ip);
        publishEvento("USER_LOGIN", data);
    }

    // publica evento de creación de order (order de business a supplier)
    public void orderCreated(String orderId, String businessName, double amount) {
        Map<String, Object> data = new HashMap<>();
        data.put("orderId", orderId);
        data.put("businessName", businessName);
        data.put("amount", amount);
        publishEvento("ORDER_CREATED", data);
    }

    // publica evento de purchase created (customer realizó un order)
    public void purchaseCreated(String purchaseId, String customerName, double amount) {
        Map<String, Object> data = new HashMap<>();
        data.put("purchaseId", purchaseId);
        data.put("customerName", customerName);
        data.put("amount", amount);
        publishEvento("COMPRA_CREATED", data);
    }

    // publica evento de order deliverydo
    public void orderDelivered(String orderId, double amount) {
        Map<String, Object> data = new HashMap<>();
        data.put("orderId", orderId);
        data.put("amount", amount);
        publishEvento("ORDER_DELIVERED", data);
    }

    // publica evento de registration de new user
    public void userRegistered(String userId, String username) {
        Map<String, Object> data = new HashMap<>();
        data.put("userId", userId);
        data.put("username", username);
        publishEvento("USER_REGISTERED", data);
    }

    // publica evento de new business pending de approval
    public void businessPendingApproval(String businessId, String businessName) {
        Map<String, Object> data = new HashMap<>();
        data.put("businessId", businessId);
        data.put("businessName", businessName);
        publishEvento("BUSINESS_PENDING", data);
    }

    // publica evento de error en el sistema
    public void errorOccurred(String service, String error) {
        Map<String, Object> data = new HashMap<>();
        data.put("service", service);
        data.put("error", error);
        publishEvento("ERROR", data);
    }

    // publica evento de business approved
    public void businessApproved(String businessId, String businessName) {
        Map<String, Object> data = new HashMap<>();
        data.put("businessId", businessId);
        data.put("businessName", businessName);
        publishEvento("BUSINESS_APPROVED", data);
    }

    // inicializa la suscripción a eventos de Redis y los reenvía a través de WebSocket
    // permite que múltiples instancias de la aplicación compartan eventos del dashboard
    @PostConstruct
    public void subscribeAEventosDashboard() {
        try {
            redisContainer.addMessageListener(new MessageListener() {
                @Override
                public void onMessage(Message message, byte[] pattern) {
                    try {
                        String channel = new String(message.getChannel(), StandardCharsets.UTF_8);
                        String body = new String(message.getBody(), StandardCharsets.UTF_8);

                        log.info("📨 Message received del canal Redis '{}': {}", channel, body);

                        // Create message para WebSocket
                        Map<String, Object> wsMessage = new HashMap<>();
                        wsMessage.put("channel", channel);
                        wsMessage.put("data", body);

                        // Send a all los customers suscritos al dashboard
                        messagingTemplate.convertAndSend("/topic/dashboard", wsMessage);

                        log.info("🔄 Evento Redis reenviado a WebSocket '/topic/dashboard' - Canal: {} - Body: {}", channel, body);
                    } catch (Exception e) {
                        log.error("❌ Failed to process message Redis", e);
                    }
                }
            }, new ChannelTopic("dashboard:events"));

            log.info("Suscripción a eventos Redis del dashboard iniciada");
        } catch (Exception e) {
            log.error("Failed to subscribe a eventos Redis del dashboard", e);
        }
    }
}

