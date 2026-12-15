package com.ecomms.app.notification.controller;

import com.ecomms.app.notification.dto.NotificationRequest;
import com.ecomms.app.notification.dto.NotificationResponse;
import com.ecomms.app.notification.service.NotificationPublisher;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

// controller REST para gestionar notifications push
// publica notifications en Redis que son consumidas por n8n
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
    public ResponseEntity<NotificationResponse> sendNotification(
            @RequestBody NotificationRequest request) {
        
        log.info("Recibida request de notificación");
        
        // Validate que se proporcionó el userId
        if (request.getUserId() == null || request.getUserId().isEmpty()) {
            log.error("userId no proporcionado en la request");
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
            
            // Publish notificación en Redis
            notificationPublisher.publishNotification(
                    request.getUserId(),
                    request.getTitle(),
                    request.getBody(),
                    dataMap
            );
            
            // Build response exitosa
            NotificationResponse response = new NotificationResponse();
            response.setSuccess(true);
            response.setMessage("Notificación published en Redis successfully");
            response.setSent(1);
            response.setTotal(1);
            
            log.info("Notificación published en Redis para user: {}", request.getUserId());
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            log.error("Failed to process request de notificación: {}", e.getMessage(), e);
            NotificationResponse errorResponse = new NotificationResponse();
            errorResponse.setSuccess(false);
            errorResponse.setMessage("Failed to publish notificación: " + e.getMessage());
            errorResponse.setSent(0);
            errorResponse.setTotal(1);
            return ResponseEntity.internalServerError().body(errorResponse);
        }
    }

}
