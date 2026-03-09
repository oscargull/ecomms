package com.cursoserbatic.proyecto.locallyapp.transaccion.compra.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CompraEntregaResumenDTO {

    private Long compraId;

    /**
     * Número total de tiendas implicadas en la compra
     * (distintas entradas en compra_items por negocio).
     */
    private int totalTiendas;

    /**
     * Número de tiendas para las que todos sus items están aprobados.
     * Útil para ver cuántas tiendas han dado el OK completo al pedido.
     */
    private int tiendasCompletamenteAprobadas;

    /**
     * Total de líneas de compra y cuántas están ya aprobadas.
     */
    private int totalItems;
    private int itemsAprobados;

    /**
     * Distancia total estimada de la ruta de entrega en kilómetros
     * (si existe una ruta calculada).
     */
    private Double distanciaTotalKm;

    /**
     * Geometría simplificada de la ruta (lista de pares [lat, lon])
     * para poder pintar un pequeño mapa de seguimiento en el frontend.
     */
    private List<List<Double>> routeGeometry;
}


