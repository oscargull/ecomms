package com.cursoserbatic.proyecto.locallyapp.transaccion.compra.model;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;

@Component
@Getter @Setter
@NoArgsConstructor
public class CompraItemDTO {
    @JsonProperty("compra_item_id")
    private Long compraItemId;

    @JsonProperty("compra_id")
    private Long compraId;

    @JsonProperty("producto_id")
    private Long productoId;

    @JsonProperty("negocio_id")
    private Long negocioId;

    private Integer cantidad;

    @JsonProperty("precio_unitario")
    private BigDecimal precioUnitario;

    @JsonProperty("precio_subtotal")
    private BigDecimal precioSubtotal;

    @JsonProperty("aprobado")
    private Boolean aprobado;

    @JsonProperty("compra_estado")
    private CompraEntity.EstadoCompra compraEstado;

    @JsonProperty("direccion_entrega")
    private String direccionEntrega;

    @JsonProperty("cliente_id")
    private Long clienteId;

    @JsonProperty("cliente_nombre")
    private String clienteNombre;

    @JsonProperty("producto_titulo")
    private String productoTitulo;
}

