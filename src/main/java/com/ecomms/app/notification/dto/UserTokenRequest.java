package com.ecomms.app.notification.dto;

import lombok.Data;

/**
 * DTO para solicitar el registration de un token FCM
 * userId puede ser opcional - si no se proporciona, se gets del token JWT
 */
@Data
public class UserTokenRequest {
    private Integer userId;  // ID del user (opcional, se gets del JWT si no se proporciona)
    private String fcmToken;
}

