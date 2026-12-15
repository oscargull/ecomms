package com.ecomms.app.notification.service;

import com.ecomms.app.common.redis.RedisService;
import com.ecomms.app.notification.dto.NotificationMessage;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.Map;
import java.util.UUID;

// service para publish notifications en el canal Redis
// las notifications son consumidas por n8n u other sistemas para send push notifications
@Service
@RequiredArgsConstructor
@Slf4j
public class NotificationPublisher {

    private final RedisService redisService;

    private static final String NOTIFICATION_CHANNEL = "notifications";

    // publica una notificación en el canal Redis
    public void publishNotification(UUID userId, String title, String body, Map<String, String> data) {
        NotificationMessage message = NotificationMessage.builder()
            .userId(userId.toString())
            .title(title)
            .body(body)
            .data(data)
            .timestamp(Instant.now().toString())
            .build();

        try {
            redisService.publishEnCanal(NOTIFICATION_CHANNEL, message);
            log.info("✅ Publicada notificación en Redis para user: {}", userId);
        } catch (Exception e) {
            log.error("❌ Failed to publish notificación en Redis", e);
        }
    }

    // publica una notificación en el canal Redis (sobrecarga con String userId)
    public void publishNotification(String userId, String title, String body, Map<String, String> data) {
        NotificationMessage message = NotificationMessage.builder()
            .userId(userId)
            .title(title)
            .body(body)
            .data(data)
            .timestamp(Instant.now().toString())
            .build();

        try {
            redisService.publishEnCanal(NOTIFICATION_CHANNEL, message);
            log.info("✅ Publicada notificación en Redis para user: {}", userId);
        } catch (Exception e) {
            log.error("❌ Failed to publish notificación en Redis", e);
        }
    }

    // publica una notificación en el canal Redis con FCM token incluido
    public void publishNotification(String userId, String fcmToken, String title, String body, Map<String, String> data) {
        NotificationMessage message = NotificationMessage.builder()
            .userId(userId)
            .fcmToken(fcmToken)
            .title(title)
            .body(body)
            .data(data)
            .timestamp(Instant.now().toString())
            .build();

        try {
            redisService.publishEnCanal(NOTIFICATION_CHANNEL, message);
            log.info("✅ Publicada notificación en Redis para user: {} con FCM token", userId);
        } catch (Exception e) {
            log.error("❌ Failed to publish notificación en Redis", e);
        }
    }
}

