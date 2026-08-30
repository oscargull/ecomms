package com.amazin.app.admin.service;

import com.amazin.app.admin.dto.PlatformStatsDTO;
import com.amazin.app.admin.model.PlatformConfigEntity;
import com.amazin.app.admin.repository.PlatformConfigRepository;
import com.amazin.app.business.repository.BusinessRepository;
import com.amazin.app.transaction.purchase.model.PurchaseEntity;
import com.amazin.app.transaction.purchase.model.PurchaseItemEntity;
import com.amazin.app.transaction.purchase.repository.PurchaseItemRepository;
import com.amazin.app.transaction.purchase.repository.PurchaseRepository;
import com.amazin.app.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;

/**
 * Service que calcula las métricas necesarias para el dashboard de administración.
 * La lógica es deliberadamente sencilla y pensada para entorno demo.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class AdminDashboardService {

    private final UserRepository userRepository;
    private final BusinessRepository businessRepository;
    private final PurchaseRepository purchaseRepository;
    private final PurchaseItemRepository purchaseItemRepository;
    private final PlatformConfigRepository platformConfigRepository;

    private static final int REVENUE_WINDOW_MINUTES = 60;

    public PlatformStatsDTO buildStatisticsDashboard() {
        long totalUsers = userRepository.count();
        long totalBusinesses = businessRepository.count();

        // Deliveries = purchases deliverydas
        List<PurchaseEntity> deliveries = purchaseRepository.findByStatus(PurchaseEntity.PurchaseStatus.DELIVERED);
        long totalDeliveries = deliveries.size();

        long deliveriesToday = deliveries.stream()
                .filter(c -> c.getActualDeliveryDate() != null &&
                        c.getActualDeliveryDate().toLocalDate().equals(java.time.LocalDate.now()))
                .count();

        PlatformConfigEntity config = platformConfigRepository.findAll()
                .stream()
                .findFirst()
                .orElseGet(PlatformConfigEntity::new);

        BigDecimal baseCommissionPercent = config.getBaseCommissionPercent() != null
                ? config.getBaseCommissionPercent()
                : BigDecimal.valueOf(5.0);

        BigDecimal plusPricePerMinute = config.getPlusPricePerMinute() != null
                ? config.getPlusPricePerMinute()
                : BigDecimal.valueOf(0.02);

        // TODO (backlog Redis/OLAP): mover este cálculo a un added incremental cuando el volumen crezca.
        BigDecimal commissionRevenue = calculateCommissionRevenue(baseCommissionPercent);

        // Por ahora estimamos Plus revenue como una simulación suave basada en nº de users y price/minuto.
        long premiumUsers = userRepository.countByIsPremiumTrue();
        BigDecimal plusRevenue = plusPricePerMinute
                .multiply(BigDecimal.valueOf(premiumUsers))
                .multiply(BigDecimal.valueOf(REVENUE_WINDOW_MINUTES));

        BigDecimal totalRevenue = commissionRevenue.add(plusRevenue).setScale(2, RoundingMode.HALF_UP);

        List<PlatformStatsDTO.RevenuePointDTO> series =
                buildSyntheticRevenueSeries(totalRevenue, REVENUE_WINDOW_MINUTES);

        return PlatformStatsDTO.builder()
                .users(PlatformStatsDTO.Metric.builder()
                        .total(totalUsers)
                        // TODO (analytics): calculate crecimiento real respecto a periodo anterior.
                        .growth(12.5d)
                        .today(0)
                        .build())
                .businesses(PlatformStatsDTO.BusinessMetric.builder()
                        .total(totalBusinesses)
                        // TODO (businesses): contar pending reales (businesses.verified = false).
                        .pending(0L)
                        .growth(8.3d)
                        .build())
                .deliveries(PlatformStatsDTO.Metric.builder()
                        .total(totalDeliveries)
                        .today(deliveriesToday)
                        .growth(5.0d)
                        .build())
                .revenue(PlatformStatsDTO.RevenueMetric.builder()
                        .total(totalRevenue)
                        .growth(7.2d)
                        .build())
                .revenueSeriesPerMinute(series)
                .build();
    }

    /**
     * Calcula los commission revenue en base a las líneas de purchase.
     * Se recorre sólo la parte deliveryda para mantener el coste razonable en un entorno demo.
     */
    private BigDecimal calculateCommissionRevenue(BigDecimal baseCommissionPercent) {
        List<PurchaseItemEntity> deliveredItems =
                purchaseItemRepository.findByPurchase_Status(PurchaseEntity.PurchaseStatus.DELIVERED);

        BigDecimal total = BigDecimal.ZERO;

        for (PurchaseItemEntity item : deliveredItems) {
            if (item.getSubtotal() == null || item.getBusiness() == null) {
                continue;
            }
            BigDecimal commissionPercent = item.getBusiness().getCommissionPercent() != null
                    ? item.getBusiness().getCommissionPercent()
                    : baseCommissionPercent;

            // Comisión = subtotal * (porcentaje / 100)
            BigDecimal commissionFraction = commissionPercent
                    .divide(BigDecimal.valueOf(100), 6, RoundingMode.HALF_UP);
            BigDecimal commissionAmount = item.getSubtotal()
                    .multiply(commissionFraction)
                    .setScale(2, RoundingMode.HALF_UP);

            total = total.add(commissionAmount);
        }

        return total;
    }

    /**
     * Genera una synthetic revenue series por minuto para el último tramo de time.
     * Esta serie es puramente visual y se basa en dividir el total en un tramo suave.
     */
    private List<PlatformStatsDTO.RevenuePointDTO> buildSyntheticRevenueSeries(
            BigDecimal totalRevenue,
            int minutes
    ) {
        List<PlatformStatsDTO.RevenuePointDTO> series = new ArrayList<>(minutes);

        if (minutes <= 0) {
            return series;
        }

        BigDecimal perMinute = totalRevenue
                .divide(BigDecimal.valueOf(minutes), 4, RoundingMode.HALF_UP);

        Instant now = Instant.now().truncatedTo(java.time.temporal.ChronoUnit.MINUTES);
        DateTimeFormatter formatter = DateTimeFormatter.ISO_INSTANT.withZone(ZoneOffset.UTC);

        for (int i = minutes - 1; i >= 0; i--) {
            Instant ts = now.minusSeconds(i * 60L);

            // Pequeña variación porcentual para que el gráfico no sea completamente plano.
            double factor = 0.9d + (i % 5) * 0.03d;
            BigDecimal value = perMinute
                    .multiply(BigDecimal.valueOf(factor))
                    .setScale(4, RoundingMode.HALF_UP);

            series.add(
                    PlatformStatsDTO.RevenuePointDTO.builder()
                            .timestamp(formatter.format(ts))
                            .amount(value)
                            .build()
            );
        }

        return series;
    }
}


