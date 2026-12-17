package com.ecomms.app.transaction.purchase.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

// Only what to buy and where. A price sent by the client is ignored.
@JsonIgnoreProperties(ignoreUnknown = true)
@Getter
@Setter
@NoArgsConstructor
public class CheckoutItemRequest {

    private Long productId;

    private String code;

    @NotNull(message = "La quantity es obligatoria")
    @Min(value = 1, message = "La quantity mínima es 1")
    private Integer quantity;

    @NotNull(message = "La store seleccionada es obligatoria")
    private Long businessId;
}


