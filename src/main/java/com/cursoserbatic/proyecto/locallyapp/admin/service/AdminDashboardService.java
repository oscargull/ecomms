package com.cursoserbatic.proyecto.locallyapp.admin.service;

import com.cursoserbatic.proyecto.locallyapp.admin.dto.PlataformaStatsDTO;
import com.cursoserbatic.proyecto.locallyapp.admin.model.PlataformaConfigEntity;
import com.cursoserbatic.proyecto.locallyapp.admin.repository.PlataformaConfigRepository;
import com.cursoserbatic.proyecto.locallyapp.negocio.repository.NegocioRepository;
import com.cursoserbatic.proyecto.locallyapp.transaccion.compra.model.CompraEntity;
import com.cursoserbatic.proyecto.locallyapp.transaccion.compra.model.CompraItemEntity;
import com.cursoserbatic.proyecto.locallyapp.transaccion.compra.repository.CompraItemRepository;
import com.cursoserbatic.proyecto.locallyapp.transaccion.compra.repository.CompraRepository;
import com.cursoserbatic.proyecto.locallyapp.usuario.repository.UserRepository;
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
 * Servicio que calcula las métricas necesarias para el dashboard de administración.
 * La lógica es deliberadamente sencilla y pensada para entorno demo.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class AdminDashboardService {

    private final UserRepository userRepository;
    private final NegocioRepository negocioRepository;
    private final CompraRepository compraRepository;
    private final CompraItemRepository compraItemRepository;
    private final PlataformaConfigRepository plataformaConfigRepository;

    private static final int REVENUE_WINDOW_MINUTES = 60;

    public PlataformaStatsDTO construirEstadisticasDashboard() {
        long totalUsers = userRepository.count();
        long totalNegocios = negocioRepository.count();

        // Entregas = compras entregadas
        List<CompraEntity> entregas = compraRepository.findByEstado(CompraEntity.EstadoCompra.ENTREGADA);
        long totalEntregas = entregas.size();

        long entregasHoy = entregas.stream()
                .filter(c -> c.getFechaEntregaReal() != null &&
                        c.getFechaEntregaReal().toLocalDate().equals(java.time.LocalDate.now()))
                .count();

        PlataformaConfigEntity config = plataformaConfigRepository.findAll()
                .stream()
                .findFirst()
                .orElseGet(PlataformaConfigEntity::new);

        BigDecimal baseCommissionPercent = config.getBaseCommissionPercent() != null
                ? config.getBaseCommissionPercent()
                : BigDecimal.valueOf(5.0);

        BigDecimal plusPricePerMinute = config.getPlusPricePerMinute() != null
                ? config.getPlusPricePerMinute()
                : BigDecimal.valueOf(0.02);

        // TODO (backlog Redis/OLAP): mover este cálculo a un agregado incremental cuando el volumen crezca.
        BigDecimal commissionRevenue = calcularIngresosPorComision(baseCommissionPercent);

        // Por ahora estimamos ingresos de Plus como una simulación suave basada en nº de usuarios y precio/minuto.
        long premiumUsers = userRepository.countByIsPremiumTrue();
        BigDecimal plusRevenue = plusPricePerMinute
                .multiply(BigDecimal.valueOf(premiumUsers))
                .multiply(BigDecimal.valueOf(REVENUE_WINDOW_MINUTES));

        BigDecimal totalRevenue = commissionRevenue.add(plusRevenue).setScale(2, RoundingMode.HALF_UP);

        List<PlataformaStatsDTO.RevenuePointDTO> series =
                construirSerieIngresosSintetica(totalRevenue, REVENUE_WINDOW_MINUTES);

        return PlataformaStatsDTO.builder()
                .users(PlataformaStatsDTO.Metric.builder()
                        .total(totalUsers)
                        // TODO (analytics): calcular crecimiento real respecto a periodo anterior.
                        .growth(12.5d)
                        .today(0)
                        .build())
                .businesses(PlataformaStatsDTO.BusinessMetric.builder()
                        .total(totalNegocios)
                        // TODO (negocios): contar pendientes reales (negocios.verificado = false).
                        .pending(0L)
                        .growth(8.3d)
                        .build())
                .deliveries(PlataformaStatsDTO.Metric.builder()
                        .total(totalEntregas)
                        .today(entregasHoy)
                        .growth(5.0d)
                        .build())
                .revenue(PlataformaStatsDTO.RevenueMetric.builder()
                        .total(totalRevenue)
                        .growth(7.2d)
                        .build())
                .revenueSeriesPerMinute(series)
                .build();
    }

    /**
     * Calcula los ingresos por comisión en base a las líneas de compra.
     * Se recorre sólo la parte entregada para mantener el coste razonable en un entorno demo.
     */
    private BigDecimal calcularIngresosPorComision(BigDecimal baseCommissionPercent) {
        List<CompraItemEntity> deliveredItems =
                compraItemRepository.findByCompra_Estado(CompraEntity.EstadoCompra.ENTREGADA);

        BigDecimal total = BigDecimal.ZERO;

        for (CompraItemEntity item : deliveredItems) {
            if (item.getPrecioSubtotal() == null || item.getNegocio() == null) {
                continue;
            }
            BigDecimal commissionPercent = item.getNegocio().getCommissionPercent() != null
                    ? item.getNegocio().getCommissionPercent()
                    : baseCommissionPercent;

            // Comisión = subtotal * (porcentaje / 100)
            BigDecimal commissionFraction = commissionPercent
                    .divide(BigDecimal.valueOf(100), 6, RoundingMode.HALF_UP);
            BigDecimal commissionAmount = item.getPrecioSubtotal()
                    .multiply(commissionFraction)
                    .setScale(2, RoundingMode.HALF_UP);

            total = total.add(commissionAmount);
        }

        return total;
    }

    /**
     * Genera una serie sintética de ingresos por minuto para el último tramo de tiempo.
     * Esta serie es puramente visual y se basa en dividir el total en un tramo suave.
     */
    private List<PlataformaStatsDTO.RevenuePointDTO> construirSerieIngresosSintetica(
            BigDecimal totalRevenue,
            int minutes
    ) {
        List<PlataformaStatsDTO.RevenuePointDTO> series = new ArrayList<>(minutes);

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
                    PlataformaStatsDTO.RevenuePointDTO.builder()
                            .timestamp(formatter.format(ts))
                            .amount(value)
                            .build()
            );
        }

        return series;
    }
}


