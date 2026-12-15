package com.ecomms.app.transaction.purchase.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;

@Getter
@Setter
@NoArgsConstructor
public class CheckoutItemRequest {

    private Long productId;

    private String code;

    @NotBlank(message = "El name del product es obligatorio")
    private String title;

    private String description;

    private String category;

    private String imageUrl;

    private String brand;

    @NotNull(message = "La quantity es obligatoria")
    @Min(value = 1, message = "La quantity mínima es 1")
    private Integer quantity;

    @NotNull(message = "El price unitario es obligatorio")
    private BigDecimal unitPrice;

    private BigDecimal basePrice;

    @NotNull(message = "La store seleccionada es obligatoria")
    private Long businessId;
}


