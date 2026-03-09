package com.cursoserbatic.proyecto.locallyapp.transaccion.compra.model;

import com.cursoserbatic.proyecto.locallyapp.cliente.model.ClienteEntity;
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
@Table(name = "compras")
@Getter @Setter
@NoArgsConstructor
public class CompraEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "compra_id")
    private Long compraId;

    @ManyToOne(optional = false)
    @JoinColumn(name = "cliente_id", nullable = false)
    private ClienteEntity cliente;

    @Enumerated(EnumType.STRING)
    @Column(name = "estado")
    private EstadoCompra estado = EstadoCompra.PENDIENTE;

    @Column(name = "fecha_compra")
    private LocalDateTime fechaCompra;

    @Column(name = "fecha_entrega_esperada")
    private LocalDate fechaEntregaEsperada;

    @Column(name = "fecha_entrega_real")
    private LocalDateTime fechaEntregaReal;

    @Column(name = "precio_total", precision = 10, scale = 2)
    private BigDecimal precioTotal = BigDecimal.ZERO;

    @Column(name = "descripcion", length = 500)
    private String descripcion;

    @Column(name = "direccion_entrega", length = 255)
    private String direccionEntrega;

    @Column(name = "metodo_pago", length = 50)
    private String metodoPago;

    @Column(name = "contacto_nombre", length = 120)
    private String contactoNombre;

    @Column(name = "contacto_email", length = 120)
    private String contactoEmail;

    @Column(name = "contacto_telefono", length = 40)
    private String contactoTelefono;

    /**
     * Coste total de entrega asociado a esta compra (incluye posibles suplementos
     * por estar fuera del radio de entrega de alguna tienda).
     */
    @Column(name = "delivery_cost", precision = 10, scale = 2)
    private BigDecimal deliveryCost = BigDecimal.ZERO;

    @CreationTimestamp
    @Column(name = "fecha_creacion", updatable = false)
    private LocalDateTime fechaCreacion;

    @UpdateTimestamp
    @Column(name = "ultima_actualizacion")
    private LocalDateTime ultimaActualizacion;

    public enum EstadoCompra {
        PENDIENTE,
        CONFIRMADA,
        EN_PREPARACION,
        ENVIADA,
        ENTREGADA,
        CANCELADA
    }
    public CompraEntity(ClienteEntity cliente) {
        this.cliente = cliente;
    }
}
