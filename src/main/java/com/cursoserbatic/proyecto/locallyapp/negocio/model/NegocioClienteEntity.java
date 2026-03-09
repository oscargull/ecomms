package com.cursoserbatic.proyecto.locallyapp.negocio.model;

import com.cursoserbatic.proyecto.locallyapp.cliente.model.ClienteEntity;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Entity
@Table(name = "negocio_clientes")
@Getter
@Setter
@NoArgsConstructor
public class NegocioClienteEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "negocio_cliente_id")
    private Long negocioClienteId;

    @ManyToOne(optional = false)
    @JoinColumn(name = "negocio_id", nullable = false)
    private NegocioEntity negocio;

    @ManyToOne(optional = false)
    @JoinColumn(name = "cliente_id", nullable = false)
    private ClienteEntity cliente;

    /**
     * Indica si el cliente es VIP para este negocio concreto.
     * Clientes VIP no deberían pagar costes extra de entrega para esta tienda.
     */
    @Column(name = "es_vip", nullable = false)
    private Boolean esVip = Boolean.FALSE;

    @Column(name = "fecha_creacion", updatable = false)
    private LocalDateTime fechaCreacion;

    @Column(name = "ultima_actualizacion")
    private LocalDateTime ultimaActualizacion;
}


