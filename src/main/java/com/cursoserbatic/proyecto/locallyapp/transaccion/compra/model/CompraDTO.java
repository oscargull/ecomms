package com.cursoserbatic.proyecto.locallyapp.transaccion.compra.model;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Component
@Getter @Setter
@NoArgsConstructor
public class CompraDTO {
    @JsonProperty("compra_id")
    private Long compraId;

    @JsonProperty("cliente_id")
    private Long clienteId;

    private CompraEntity.EstadoCompra estado;

    @JsonProperty("fecha_compra")
    private LocalDateTime fechaCompra;

    @JsonProperty("fecha_entrega_esperada")
    private LocalDate fechaEntregaEsperada;

    @JsonProperty("fecha_entrega_real")
    private LocalDateTime fechaEntregaReal;

    @JsonProperty("precio_total")
    private BigDecimal precioTotal;

    private String descripcion;

    @JsonProperty("direccion_entrega")
    private String direccionEntrega;
}

