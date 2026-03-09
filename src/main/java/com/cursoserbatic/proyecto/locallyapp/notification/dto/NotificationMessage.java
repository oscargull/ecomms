package com.cursoserbatic.proyecto.locallyapp.notification.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.io.Serializable;
import java.util.Map;

/**
 * Mensaje de notificación que se publica en el canal Redis
 * Utilizado para enviar notificaciones push a través de n8n u otros sistemas
 */
@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class NotificationMessage implements Serializable {
    
    private String userId;
    private String fcmToken;  // Token FCM del usuario para enviar la notificación
    private String title;
    private String body;
    private Map<String, String> data;
    private String timestamp;
}

