package com.amazin.app.transaction.purchase.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
@NoArgsConstructor
public class CheckoutRequest {

    @NotBlank(message = "La dirección de delivery es obligatoria")
    private String deliveryAddress;

    private String notes;

    private String paymentMethod;

    private ContactInfo contact;

    @Valid
    @NotEmpty(message = "La purchase debe include al menos un product")
    private List<CheckoutItemRequest> items;

    @Getter
    @Setter
    @NoArgsConstructor
    public static class ContactInfo {
        private String name;
        private String email;
        private String phone;
    }
}


