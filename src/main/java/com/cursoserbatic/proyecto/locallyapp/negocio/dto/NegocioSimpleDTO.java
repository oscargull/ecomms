package com.cursoserbatic.proyecto.locallyapp.negocio.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class NegocioSimpleDTO {

    private Long negocioId;
    private String nombre;
    private String ciudad;
    private Boolean activo;
    private Boolean verificado;
    private BigDecimal rating;
    private Integer totalRatings;

    /**
     * Número total de pedidos (items de compra) asociados a este negocio.
     */
    private long totalPedidos;

    /**
     * Número de productos activos (en venta) en el inventario del negocio.
     */
    private long productosActivos;

    /**
     * Comisión específica del negocio (si existe) y comisión base de plataforma,
     * para que el admin vea rápidamente qué porcentaje se aplica.
     */
    private BigDecimal commissionPercent;
    private BigDecimal baseCommissionPercent;
}

