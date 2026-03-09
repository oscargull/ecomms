package com.cursoserbatic.proyecto.locallyapp.negocio.dto;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;

@Getter
@Setter
@NoArgsConstructor
public class NegocioClienteDTO {

    private Long clienteId;
    private String nombre;
    private String apellidos;
    private String telefono;

    /**
     * Número total de compras asociadas a este negocio para el cliente.
     */
    private Long totalPedidos;

    /**
     * Suma del importe total pagado (precio productos + delivery) en este negocio.
     */
    private BigDecimal totalGastado;

    /**
     * Indica si el cliente es VIP para este negocio concreto (no paga costes extra de entrega).
     */
    private Boolean vip;
}

