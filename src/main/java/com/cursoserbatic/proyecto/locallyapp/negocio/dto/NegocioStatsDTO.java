package com.cursoserbatic.proyecto.locallyapp.negocio.dto;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@Getter
@Setter
@NoArgsConstructor
public class NegocioStatsDTO {
    private BigDecimal ventasTotales;
    private Long pedidosTotales;
    private Map<String, Long> pedidosPorEstado;
    private List<Map<String, Object>> topProductos;
    private BigDecimal ventasUltimos30Dias;
}

