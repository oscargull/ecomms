package com.cursoserbatic.proyecto.locallyapp.notification.dto;

import lombok.Getter;
import lombok.Setter;

import java.util.Map;

// DTO para solicitar el envío de una notificación push
// publica en Redis para que n8n la procese
@Getter
@Setter
public class NotificationRequest {
    private String userId;     // ID del usuario (requerido)
    private String title;
    private String body;
    private Map<String, Object> data;
}

