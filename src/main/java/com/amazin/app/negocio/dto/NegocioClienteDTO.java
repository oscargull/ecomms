package com.amazin.app.business.dto;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;

@Getter
@Setter
@NoArgsConstructor
public class BusinessCustomerDTO {

    private Long customerId;
    private String name;
    private String lastNames;
    private String phone;

    /**
     * Número total de purchases asociadas a este business para el customer.
     */
    private Long totalOrders;

    /**
     * Suma del importe total pagado (price products + delivery) en este business.
     */
    private BigDecimal totalSpent;

    /**
     * Indica si el customer es VIP para este business concreto (no paga costes extra de delivery).
     */
    private Boolean vip;
}

