package com.cursoserbatic.proyecto.locallyapp.notification.controller;

import com.cursoserbatic.proyecto.locallyapp.notification.dto.NotificationRequest;
import com.cursoserbatic.proyecto.locallyapp.notification.dto.NotificationResponse;
import com.cursoserbatic.proyecto.locallyapp.notification.service.NotificationPublisher;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

// controlador REST para gestionar notificaciones push
// publica notificaciones en Redis que son consumidas por n8n
@RestController
@RequestMapping("/api/notifications")
@Slf4j
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
public class NotificationController {

    private final NotificationPublisher notificationPublisher;

    public NotificationController(NotificationPublisher notificationPublisher) {
        this.notificationPublisher = notificationPublisher;
    }

    // publica una notificación en Redis para que n8n la procese
    @PostMapping("/send")
    public ResponseEntity<NotificationResponse> enviarNotificacion(
            @RequestBody NotificationRequest request) {
        
        log.info("Recibida solicitud de notificación");
        
        // Validar que se proporcionó el userId
        if (request.getUserId() == null || request.getUserId().isEmpty()) {
            log.error("userId no proporcionado en la solicitud");
            NotificationResponse errorResponse = new NotificationResponse();
            errorResponse.setSuccess(false);
            errorResponse.setMessage("userId es requerido");
            return ResponseEntity.badRequest().body(errorResponse);
        }
        
        try {
            // Convertir Map<String, Object> a Map<String, String> si hay datos
            Map<String, String> dataMap = null;
            if (request.getData() != null && !request.getData().isEmpty()) {
                dataMap = new HashMap<>();
                for (Map.Entry<String, Object> entry : request.getData().entrySet()) {
                    Object value = entry.getValue();
                    String stringValue = value == null ? "" : value.toString();
                    dataMap.put(entry.getKey(), stringValue);
                }
            }
            
            // Publicar notificación en Redis
            notificationPublisher.publicarNotificacion(
                    request.getUserId(),
                    request.getTitle(),
                    request.getBody(),
                    dataMap
            );
            
            // Construir respuesta exitosa
            NotificationResponse response = new NotificationResponse();
            response.setSuccess(true);
            response.setMessage("Notificación publicada en Redis exitosamente");
            response.setSent(1);
            response.setTotal(1);
            
            log.info("Notificación publicada en Redis para usuario: {}", request.getUserId());
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            log.error("Error al procesar solicitud de notificación: {}", e.getMessage(), e);
            NotificationResponse errorResponse = new NotificationResponse();
            errorResponse.setSuccess(false);
            errorResponse.setMessage("Error al publicar notificación: " + e.getMessage());
            errorResponse.setSent(0);
            errorResponse.setTotal(1);
            return ResponseEntity.internalServerError().body(errorResponse);
        }
    }

}
