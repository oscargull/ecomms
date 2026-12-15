package com.ecomms.app.business.dto;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@Getter
@Setter
@NoArgsConstructor
public class BusinessStatsDTO {
    private BigDecimal totalSales;
    private Long totalOrders;
    private Map<String, Long> ordersByStatus;
    private List<Map<String, Object>> topProducts;
    private BigDecimal salesLast30Days;
}

