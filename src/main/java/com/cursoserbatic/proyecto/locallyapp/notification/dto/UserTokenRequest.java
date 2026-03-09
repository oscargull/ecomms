package com.cursoserbatic.proyecto.locallyapp.notification.dto;

import lombok.Data;

/**
 * DTO para solicitar el registro de un token FCM
 * userId puede ser opcional - si no se proporciona, se obtiene del token JWT
 */
@Data
public class UserTokenRequest {
    private Integer userId;  // ID del usuario (opcional, se obtiene del JWT si no se proporciona)
    private String fcmToken;
}

