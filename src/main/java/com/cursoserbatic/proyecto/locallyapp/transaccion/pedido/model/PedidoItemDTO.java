package com.cursoserbatic.proyecto.locallyapp.transaccion.pedido.model;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;

@Component
@Getter @Setter
@NoArgsConstructor
public class PedidoItemDTO {
    @JsonProperty("pedido_item_id")
    private Long pedidoItemId;

    @JsonProperty("pedido_id")
    private Long pedidoId;

    @JsonProperty("producto_id")
    private Long productoId;

    private Integer cantidad;

    @JsonProperty("precio_unitario")
    private BigDecimal precioUnitario;

    @JsonProperty("precio_subtotal")
    private BigDecimal precioSubtotal;
}

