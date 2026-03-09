package com.cursoserbatic.proyecto.locallyapp.common.toast;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.Map;

/**
 * Servicio para enviar notificaciones toast en tiempo real a usuarios específicos.
 * Utiliza WebSocket para enviar mensajes a usuarios individuales o broadcasts al dashboard de admin.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class ToastService {

    private final SimpMessagingTemplate messagingTemplate;

    /**
     * Envía un toast a un usuario específico.
     * 
     * @param username Nombre de usuario del destinatario
     * @param message Mensaje a mostrar
     * @param type Tipo de toast: "success", "error", "warning", "info"
     * @param duration Duración en milisegundos (por defecto 3000)
     */
    public void enviarToast(String username, String message, String type, int duration) {
        Map<String, Object> toast = new HashMap<>();
        toast.put("message", message);
        toast.put("type", type);
        toast.put("duration", duration);
        toast.put("timestamp", System.currentTimeMillis());

        try {
            // Enviar a usuario específico
            messagingTemplate.convertAndSendToUser(
                username,
                "/queue/toasts",
                toast
            );
            log.debug("Toast enviado a usuario {}: {} - {}", username, type, message);
        } catch (Exception e) {
            log.error("Error al enviar toast a usuario {}", username, e);
        }
    }

    /**
     * Envía un toast de éxito.
     */
    public void success(String username, String message) {
        enviarToast(username, message, "success", 3000);
    }

    /**
     * Envía un toast de error.
     */
    public void error(String username, String message) {
        enviarToast(username, message, "error", 5000);
    }

    /**
     * Envía un toast de información.
     */
    public void info(String username, String message) {
        enviarToast(username, message, "info", 3000);
    }

    /**
     * Envía un toast de advertencia.
     */
    public void warning(String username, String message) {
        enviarToast(username, message, "warning", 4000);
    }

    /**
     * Envía un toast broadcast al dashboard de administración.
     * Útil para notificaciones que deben ver todos los administradores.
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
            log.error("Error al enviar toast broadcast a admin", e);
        }
    }
}

