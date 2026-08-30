package com.amazin.app.common.toast;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.Map;

/**
 * Service para send notifications toast en time real a users específicos.
 * Utiliza WebSocket para send messages a users individuales o broadcasts al dashboard de admin.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class ToastService {

    private final SimpMessagingTemplate messagingTemplate;

    /**
     * Envía un toast a un user específico.
     * 
     * @param username Name de user del destinatario
     * @param message Message a show
     * @param type Type de toast: "success", "error", "warning", "info"
     * @param duration Duración en milisegundos (por defecto 3000)
     */
    public void sendToast(String username, String message, String type, int duration) {
        Map<String, Object> toast = new HashMap<>();
        toast.put("message", message);
        toast.put("type", type);
        toast.put("duration", duration);
        toast.put("timestamp", System.currentTimeMillis());

        try {
            // Send a user específico
            messagingTemplate.convertAndSendToUser(
                username,
                "/queue/toasts",
                toast
            );
            log.debug("Toast enviado a user {}: {} - {}", username, type, message);
        } catch (Exception e) {
            log.error("Failed to send toast a user {}", username, e);
        }
    }

    /**
     * Envía un toast de éxito.
     */
    public void success(String username, String message) {
        sendToast(username, message, "success", 3000);
    }

    /**
     * Envía un toast de error.
     */
    public void error(String username, String message) {
        sendToast(username, message, "error", 5000);
    }

    /**
     * Envía un toast de información.
     */
    public void info(String username, String message) {
        sendToast(username, message, "info", 3000);
    }

    /**
     * Envía un toast de advertencia.
     */
    public void warning(String username, String message) {
        sendToast(username, message, "warning", 4000);
    }

    /**
     * Envía un toast broadcast al dashboard de administración.
     * Útil para notifications que deben ver all los administradores.
     */
    public void broadcastToAdmin(String message, String type) {
        Map<String, Object> toast = new HashMap<>();
        toast.put("message", message);
        toast.put("type", type);
        toast.put("duration", 5000);
        toast.put("timestamp", System.currentTimeMillis());

        try {
            messagingTemplate.convertAndSend("/topic/admin/toasts", toast);
            log.debug("Toast broadcast a admin: {} - {}", type, message);
        } catch (Exception e) {
            log.error("Failed to send toast broadcast a admin", e);
        }
    }
}

