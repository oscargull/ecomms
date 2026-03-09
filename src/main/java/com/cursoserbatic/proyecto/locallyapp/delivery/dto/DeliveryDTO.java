package com.cursoserbatic.proyecto.locallyapp.delivery.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

// DTO para entregas activas almacenadas en Redis
// incluye la información completa de la ruta para animación en el mapa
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
    private Long compraId;
    private Long clienteId;
    
    // información completa de la ruta para animación
    private RutaDTO route;
    
    // campo opcional para actualizaciones WebSocket
    private String eventType; // DELIVERY_STARTED, STATUS_UPDATED, DELIVERY_COMPLETED
}

