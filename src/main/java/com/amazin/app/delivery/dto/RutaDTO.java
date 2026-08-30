package com.amazin.app.delivery.dto;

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
public class RouteDTO {
    private UUID routeId;
    private Long purchaseId;
    private Long customerId;
    private List<RouteWaypointDTO> waypoints;
    private RouteMetrics metrics;
    private RoutePerformance performance;
    private LocalDateTime createdAt;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class RouteMetrics {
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
    public static class RoutePerformance {
        private Double actualDurationSeconds;
        private Double actualDistanceMeters;
        private List<Double> legDelaysSeconds;
        private LocalDateTime startedAt;
        private LocalDateTime completedAt;
    }
}

