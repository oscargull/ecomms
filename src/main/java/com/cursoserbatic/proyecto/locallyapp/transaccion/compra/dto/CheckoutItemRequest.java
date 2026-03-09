package com.cursoserbatic.proyecto.locallyapp.transaccion.compra.dto;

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

    private Long productoId;

    private String codigo;

    @NotBlank(message = "El nombre del producto es obligatorio")
    private String titulo;

    private String descripcion;

    private String categoria;

    private String urlImagen;

    private String marca;

    @NotNull(message = "La cantidad es obligatoria")
    @Min(value = 1, message = "La cantidad mínima es 1")
    private Integer cantidad;

    @NotNull(message = "El precio unitario es obligatorio")
    private BigDecimal precioUnitario;

    @NotNull(message = "La tienda seleccionada es obligatoria")
    private Long negocioId;
}


