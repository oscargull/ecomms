package com.cursoserbatic.proyecto.locallyapp.transaccion.compra.dto;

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

    @NotBlank(message = "La dirección de entrega es obligatoria")
    private String direccionEntrega;

    private String notas;

    private String metodoPago;

    private ContactInfo contacto;

    @Valid
    @NotEmpty(message = "La compra debe incluir al menos un producto")
    private List<CheckoutItemRequest> items;

    @Getter
    @Setter
    @NoArgsConstructor
    public static class ContactInfo {
        private String nombre;
        private String email;
        private String telefono;
    }
}


