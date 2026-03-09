package com.cursoserbatic.proyecto.locallyapp.admin.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.util.List;

/**
 * DTO compacto para devolver las métricas principales del dashboard de administración.
 * Mantiene una estructura cercana a lo que necesita el frontend para reducir lógica de mapeo.
 */
@Data
@Builder
public class PlataformaStatsDTO {

    private Metric users;
    private BusinessMetric businesses;
    private Metric deliveries;
    private RevenueMetric revenue;
    private List<RevenuePointDTO> revenueSeriesPerMinute;

    @Data
    @Builder
    @AllArgsConstructor
    public static class Metric {
        private long total;
        private double growth;
        private long today;
    }

    @Data
    @Builder
    @AllArgsConstructor
    public static class BusinessMetric {
        private long total;
        private long pending;
        private double growth;
    }

    @Data
    @Builder
    @AllArgsConstructor
    public static class RevenueMetric {
        private BigDecimal total;
        private double growth;
    }

    @Data
    @Builder
    @AllArgsConstructor
    public static class RevenuePointDTO {
        private String timestamp; // ISO-8601 por minuto (ej. 2025-12-02T10:05:00Z)
        private BigDecimal amount;
    }
}

