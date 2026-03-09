package com.cursoserbatic.proyecto.locallyapp.transaccion.pedido.model;

import com.cursoserbatic.proyecto.locallyapp.negocio.model.NegocioEntity;
import com.cursoserbatic.proyecto.locallyapp.proveedor.model.ProveedorEntity;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "pedidos")
@Getter @Setter
@NoArgsConstructor
public class PedidoEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "pedido_id")
    private Long pedidoId;

    @ManyToOne(optional = false)
    @JoinColumn(name = "negocio_id", nullable = false)
    private NegocioEntity negocio;

    @ManyToOne(optional = false)
    @JoinColumn(name = "proveedor_id", nullable = false)
    private ProveedorEntity proveedor;

    @Enumerated(EnumType.STRING)
    @Column(name = "estado")
    private EstadoPedido estado = EstadoPedido.PLANIFICADO;

    @Column(name = "fecha_pedido")
    private LocalDate fechaPedido;

    @Column(name = "fecha_entrega_esperada")
    private LocalDate fechaEntregaEsperada;

    @Column(name = "fecha_entrega_real")
    private LocalDate fechaEntregaReal;

    @Column(name = "descripcion", length = 500)
    private String descripcion;

    @Column(name = "precio_total", precision = 10, scale = 2)
    private BigDecimal precioTotal = BigDecimal.ZERO;

    // campos de simulación de entrega
    @Column(name = "tiempo_entrega_estimado")
    private Integer tiempoEntregaEstimado;

    @Column(name = "tiempo_entrega_real")
    private Integer tiempoEntregaReal;

    @Enumerated(EnumType.STRING)
    @Column(name = "estado_entrega")
    private EstadoEntrega estadoEntrega = EstadoEntrega.PENDING;

    @CreationTimestamp
    @Column(name = "fecha_creacion", updatable = false)
    private LocalDateTime fechaCreacion;

    @UpdateTimestamp
    @Column(name = "ultima_actualizacion")
    private LocalDateTime ultimaActualizacion;

    public enum EstadoPedido {
        PLANIFICADO,
        ENVIADO,
        EN_TRANSITO,
        RECIBIDO,
        FINALIZADO,
        CANCELADO
    }

    public enum EstadoEntrega {
        PENDING,
        IN_PROGRESS,
        DELIVERED,
        FAILED
    }

    public PedidoEntity(NegocioEntity negocio, ProveedorEntity proveedor) {
        this.negocio = negocio;
        this.proveedor = proveedor;
    }
}

