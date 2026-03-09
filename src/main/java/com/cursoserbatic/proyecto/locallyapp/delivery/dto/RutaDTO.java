package com.cursoserbatic.proyecto.locallyapp.delivery.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@JsonInclude(JsonInclude.Include.NON_NULL)
public class RutaDTO {
    private UUID routeId;
    private Long compraId;
    private Long clienteId;
    private List<RutaWaypointDTO> waypoints;
    private RutaMetrics metrics;
    private RutaPerformance performance;
    private LocalDateTime createdAt;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class RutaMetrics {
        private double totalDistanceMeters;
        private double totalDurationSeconds;
        private double simulatedDurationSeconds;
        private double osrmDurationSeconds;
        private List<Double> legDistancesMeters;
        private List<Double> legDurationsSeconds;
        private List<List<Double>> routeGeometry; // [ [lat, lon], ... ]
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class RutaPerformance {
        private Double actualDurationSeconds;
        private Double actualDistanceMeters;
        private List<Double> legDelaysSeconds;
        private LocalDateTime startedAt;
        private LocalDateTime completedAt;
    }
}

