package com.cursoserbatic.proyecto.locallyapp.notification.service;

import com.cursoserbatic.proyecto.locallyapp.common.redis.RedisService;
import com.cursoserbatic.proyecto.locallyapp.notification.dto.NotificationMessage;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.Map;
import java.util.UUID;

// servicio para publicar notificaciones en el canal Redis
// las notificaciones son consumidas por n8n u otros sistemas para enviar push notifications
@Service
@RequiredArgsConstructor
@Slf4j
public class NotificationPublisher {

    private final RedisService redisService;

    private static final String NOTIFICATION_CHANNEL = "notifications";

    // publica una notificación en el canal Redis
    public void publicarNotificacion(UUID userId, String title, String body, Map<String, String> data) {
        NotificationMessage message = NotificationMessage.builder()
            .userId(userId.toString())
            .title(title)
            .body(body)
            .data(data)
            .timestamp(Instant.now().toString())
            .build();

        try {
            redisService.publicarEnCanal(NOTIFICATION_CHANNEL, message);
            log.info("✅ Publicada notificación en Redis para usuario: {}", userId);
        } catch (Exception e) {
            log.error("❌ Error al publicar notificación en Redis", e);
        }
    }

    // publica una notificación en el canal Redis (sobrecarga con String userId)
    public void publicarNotificacion(String userId, String title, String body, Map<String, String> data) {
        NotificationMessage message = NotificationMessage.builder()
            .userId(userId)
            .title(title)
            .body(body)
            .data(data)
            .timestamp(Instant.now().toString())
            .build();

        try {
            redisService.publicarEnCanal(NOTIFICATION_CHANNEL, message);
            log.info("✅ Publicada notificación en Redis para usuario: {}", userId);
        } catch (Exception e) {
            log.error("❌ Error al publicar notificación en Redis", e);
        }
    }

    // publica una notificación en el canal Redis con FCM token incluido
    public void publicarNotificacion(String userId, String fcmToken, String title, String body, Map<String, String> data) {
        NotificationMessage message = NotificationMessage.builder()
            .userId(userId)
            .fcmToken(fcmToken)
            .title(title)
            .body(body)
            .data(data)
            .timestamp(Instant.now().toString())
            .build();

        try {
            redisService.publicarEnCanal(NOTIFICATION_CHANNEL, message);
            log.info("✅ Publicada notificación en Redis para usuario: {} con FCM token", userId);
        } catch (Exception e) {
            log.error("❌ Error al publicar notificación en Redis", e);
        }
    }
}

