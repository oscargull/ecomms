package com.ecomms.app.transaction.order.model;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDate;

@Component
@Getter @Setter
@NoArgsConstructor
public class OrderDTO {
    @JsonProperty("order_id")
    private Long orderId;

    @JsonProperty("business_id")
    private Long businessId;

    @JsonProperty("supplier_id")
    private Long supplierId;

    private OrderEntity.OrderStatus status;

    @JsonProperty("order_date")
    private LocalDate orderDate;

    @JsonProperty("expected_delivery_date")
    private LocalDate expectedDeliveryDate;

    @JsonProperty("actual_delivery_date")
    private LocalDate actualDeliveryDate;

    private String description;

    @JsonProperty("total_price")
    private BigDecimal totalPrice;

    // campos de simulación de delivery
    @JsonProperty("estimated_delivery_time")
    private Integer estimatedDeliveryTime;

    @JsonProperty("actual_delivery_time")
    private Integer actualDeliveryTime;

    @JsonProperty("delivery_status")
    private OrderEntity.DeliveryStatus deliveryStatus;
}

