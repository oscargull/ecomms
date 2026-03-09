package com.cursoserbatic.proyecto.locallyapp.transaccion.pedido.model;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDate;

@Component
@Getter @Setter
@NoArgsConstructor
public class PedidoDTO {
    @JsonProperty("pedido_id")
    private Long pedidoId;

    @JsonProperty("negocio_id")
    private Long negocioId;

    @JsonProperty("proveedor_id")
    private Long proveedorId;

    private PedidoEntity.EstadoPedido estado;

    @JsonProperty("fecha_pedido")
    private LocalDate fechaPedido;

    @JsonProperty("fecha_entrega_esperada")
    private LocalDate fechaEntregaEsperada;

    @JsonProperty("fecha_entrega_real")
    private LocalDate fechaEntregaReal;

    private String descripcion;

    @JsonProperty("precio_total")
    private BigDecimal precioTotal;

    // campos de simulación de entrega
    @JsonProperty("tiempo_entrega_estimado")
    private Integer tiempoEntregaEstimado;

    @JsonProperty("tiempo_entrega_real")
    private Integer tiempoEntregaReal;

    @JsonProperty("estado_entrega")
    private PedidoEntity.EstadoEntrega estadoEntrega;
}

