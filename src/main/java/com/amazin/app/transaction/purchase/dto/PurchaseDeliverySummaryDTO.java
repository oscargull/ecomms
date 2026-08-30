package com.amazin.app.transaction.purchase.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PurchaseDeliverySummaryDTO {

    private Long purchaseId;

    /**
     * Número total de stores implicadas en la purchase
     * (distintas entradas en purchase_items por business).
     */
    private int totalStores;

    /**
     * Número de stores para las que all sus items están approved.
     * Útil para ver cuántas stores han dado el OK completo al order.
     */
    private int storesCompletamenteAprobadas;

    /**
     * Total de líneas de purchase y cuántas están ya aprobadas.
     */
    private int totalItems;
    private int itemsApproved;

    /**
     * Distancia total estimada de la route de delivery en kilómetros
     * (si existe una route calculada).
     */
    private Double totalDistanceKm;

    /**
     * Geometría simplificada de la route (lista de pares [lat, lon])
     * para poder pintar un pequeño mapa de seguimiento en el frontend.
     */
    private List<List<Double>> routeGeometry;
}


