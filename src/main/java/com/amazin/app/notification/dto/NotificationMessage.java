package com.amazin.app.notification.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.io.Serializable;
import java.util.Map;

/**
 * Message de notificación que se publica en el canal Redis
 * Utilizado para send notifications push a través de n8n u other sistemas
 */
@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class NotificationMessage implements Serializable {
    
    private String userId;
    private String fcmToken;  // Token FCM del user para send la notificación
    private String title;
    private String body;
    private Map<String, String> data;
    private String timestamp;
}

