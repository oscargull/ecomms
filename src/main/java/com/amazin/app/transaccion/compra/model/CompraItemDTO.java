package com.amazin.app.transaction.purchase.model;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;

@Component
@Getter @Setter
@NoArgsConstructor
public class PurchaseItemDTO {
    @JsonProperty("purchase_item_id")
    private Long purchaseItemId;

    @JsonProperty("purchase_id")
    private Long purchaseId;

    @JsonProperty("product_id")
    private Long productId;

    @JsonProperty("business_id")
    private Long businessId;

    private Integer quantity;

    @JsonProperty("unit_price")
    private BigDecimal unitPrice;

    @JsonProperty("subtotal")
    private BigDecimal subtotal;

    @JsonProperty("approved")
    private Boolean approved;

    @JsonProperty("purchase_status")
    private PurchaseEntity.PurchaseStatus purchaseStatus;

    @JsonProperty("delivery_address")
    private String deliveryAddress;

    @JsonProperty("customer_id")
    private Long customerId;

    @JsonProperty("customer_name")
    private String customerName;

    @JsonProperty("product_title")
    private String productTitle;
}

