package com.amazin.app.transaction.purchase.model;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Component
@Getter @Setter
@NoArgsConstructor
public class PurchaseDTO {
    @JsonProperty("purchase_id")
    private Long purchaseId;

    @JsonProperty("customer_id")
    private Long customerId;

    private PurchaseEntity.PurchaseStatus status;

    @JsonProperty("purchase_date")
    private LocalDateTime purchaseDate;

    @JsonProperty("expected_delivery_date")
    private LocalDate expectedDeliveryDate;

    @JsonProperty("actual_delivery_date")
    private LocalDateTime actualDeliveryDate;

    @JsonProperty("total_price")
    private BigDecimal totalPrice;

    private String description;

    @JsonProperty("delivery_address")
    private String deliveryAddress;
}

