package com.cursoserbatic.proyecto.locallyapp.negocio.service;

import com.cursoserbatic.proyecto.locallyapp.negocio.model.NegocioEntity;
import com.cursoserbatic.proyecto.locallyapp.negocio.dto.NegocioStatsDTO;
import com.cursoserbatic.proyecto.locallyapp.negocio.repository.NegocioRepository;
import com.cursoserbatic.proyecto.locallyapp.transaccion.compra.model.CompraEntity;
import com.cursoserbatic.proyecto.locallyapp.transaccion.compra.model.CompraItemEntity;
import com.cursoserbatic.proyecto.locallyapp.transaccion.compra.repository.CompraItemRepository;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class NegocioEstadisticasService {

    private final NegocioRepository negocioRepository;
    private final CompraItemRepository compraItemRepository;

    public NegocioEstadisticasService(NegocioRepository negocioRepository,
                                      CompraItemRepository compraItemRepository) {
        this.negocioRepository = negocioRepository;
        this.compraItemRepository = compraItemRepository;
    }

    public NegocioStatsDTO obtenerEstadisticas(Long negocioId) {
        NegocioEntity negocio = negocioRepository.findById(negocioId)
                .orElseThrow(() -> new IllegalArgumentException("Negocio no encontrado: " + negocioId));

        List<CompraItemEntity> items = compraItemRepository.findByNegocio_NegocioId(negocio.getNegocioId());

        BigDecimal ventasTotales = BigDecimal.ZERO;
        BigDecimal ventasUltimos30Dias = BigDecimal.ZERO;
        Map<String, Long> pedidosPorEstado = new HashMap<>();
        Map<Long, Map<String, Object>> topProductosMap = new HashMap<>();
        Set<Long> pedidosUnicos = new HashSet<>();

        LocalDateTime hace30Dias = LocalDateTime.now().minusDays(30);

        for (CompraItemEntity item : items) {
            CompraEntity compra = item.getCompra();
            if (compra == null) continue;

            pedidosUnicos.add(compra.getCompraId());

            BigDecimal subtotal = item.getPrecioSubtotal() != null
                    ? item.getPrecioSubtotal()
                    : item.getPrecioUnitario() != null
                        ? item.getPrecioUnitario().multiply(BigDecimal.valueOf(item.getCantidad()))
                        : BigDecimal.ZERO;

            ventasTotales = ventasTotales.add(subtotal);
            if (compra.getFechaCompra() != null && compra.getFechaCompra().isAfter(hace30Dias)) {
                ventasUltimos30Dias = ventasUltimos30Dias.add(subtotal);
            }

            String estado = compra.getEstado() != null ? compra.getEstado().name() : "PENDIENTE";
            pedidosPorEstado.merge(estado, 1L, Long::sum);

            if (item.getProducto() != null) {
                Long productoId = item.getProducto().getProductoId();
                Map<String, Object> productoData = topProductosMap.computeIfAbsent(productoId, id -> {
                    Map<String, Object> nuevo = new HashMap<>();
                    nuevo.put("productoId", productoId);
                    nuevo.put("titulo", item.getProducto().getTitulo());
                    nuevo.put("cantidadVendida", 0L);
                    nuevo.put("ingresoTotal", BigDecimal.ZERO);
                    return nuevo;
                });
                productoData.put("cantidadVendida", ((Long) productoData.get("cantidadVendida")) + item.getCantidad());
                productoData.put("ingresoTotal", ((BigDecimal) productoData.get("ingresoTotal")).add(subtotal));
            }
        }

        List<Map<String, Object>> topProductos = topProductosMap.values().stream()
                .sorted(Comparator.comparing(p -> (Long) p.get("cantidadVendida"), Comparator.reverseOrder()))
                .limit(5)
                .collect(Collectors.toList());

        NegocioStatsDTO dto = new NegocioStatsDTO();
        dto.setVentasTotales(ventasTotales);
        dto.setVentasUltimos30Dias(ventasUltimos30Dias);
        dto.setPedidosTotales((long) pedidosUnicos.size());
        dto.setPedidosPorEstado(pedidosPorEstado);
        dto.setTopProductos(topProductos);
        return dto;
    }
}
