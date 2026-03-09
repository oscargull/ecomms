package com.cursoserbatic.proyecto.locallyapp.notification.dto;

import lombok.Getter;
import lombok.Setter;

/**
 * DTO para la respuesta del servicio de notificaciones
 */
@Getter
@Setter
public class NotificationResponse {
    private boolean success;
    private int sent;
    private int total;
    private String message;
}

