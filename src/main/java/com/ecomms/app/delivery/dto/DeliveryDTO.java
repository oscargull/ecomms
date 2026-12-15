package com.ecomms.app.delivery.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

// DTO para deliveries activas almacenadas en Redis
// incluye la información completa de la route para animación en el mapa
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@JsonInclude(JsonInclude.Include.NON_NULL)
public class DeliveryDTO {
    private String deliveryId;
    private String driverId;
    private String status;
    private LocalDateTime startTime;
    private LocalDateTime lastUpdated;
    private Long purchaseId;
    private Long customerId;
    
    // información completa de la route para animación
    private RouteDTO route;
    
    // campo opcional para updatees WebSocket
    private String eventType; // DELIVERY_STARTED, STATUS_UPDATED, DELIVERY_COMPLETED
}

