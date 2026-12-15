package com.ecomms.app.supplier.model;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;

@Component
@Getter @Setter
@NoArgsConstructor
public class SupplierDTO {
    @JsonProperty("supplier_id")
    private Long supplierId;

    private String name;

    @JsonProperty("type")
    private SupplierEntity.SupplierType type;

    @JsonProperty("distance_to_zamora")
    private BigDecimal distanceToZamora;
    private String address;
    private String city;

    @JsonProperty("postal_code")
    private String postalCode;

    private String country;
    private String phone;

    @JsonProperty("website")
    private String website;

    private String email;

    @JsonProperty("contact_name")
    private String contactName;

    @JsonProperty("effectiveness_index")
    private BigDecimal effectivenessIndex;

    @JsonProperty("shipping_cost_minimum")
    private BigDecimal shippingCostMinimum;

    @JsonProperty("shipping_cost_base")
    private BigDecimal shippingCostBase;

    @JsonProperty("order_min_price")
    private BigDecimal orderMinPrice;

    @JsonProperty("order_min_quantity")
    private Integer orderMinQuantity;

    @JsonProperty("average_rating")
    private BigDecimal averageRating;

    @JsonProperty("total_ratings")
    private Integer totalRatings;

    private Boolean active;
}

