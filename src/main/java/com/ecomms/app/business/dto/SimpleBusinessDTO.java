package com.ecomms.app.business.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SimpleBusinessDTO {

    private Long businessId;
    private String name;
    private String city;
    private Boolean active;
    private Boolean verified;
    private BigDecimal rating;
    private Integer totalRatings;

    /**
     * Número total de orders (items de purchase) asociados a este business.
     */
    private long totalOrders;

    /**
     * Número de products actives (en sale) en el inventory del business.
     */
    private long activeProducts;

    /**
     * Comisión específica del business (si existe) y comisión base de platform,
     * para que el admin vea rápidamente qué porcentaje se aplica.
     */
    private BigDecimal commissionPercent;
    private BigDecimal baseCommissionPercent;
}

