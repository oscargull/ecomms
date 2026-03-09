package com.cursoserbatic.proyecto.locallyapp.negocio.model;

import com.cursoserbatic.proyecto.locallyapp.producto.model.ProductoEntity;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import org.hibernate.annotations.UpdateTimestamp;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "negocio_inventario",
        uniqueConstraints = @UniqueConstraint(name = "uk_negocio_producto", columnNames = {"negocio_id", "producto_id"}))
@Getter @Setter
public class NegocioInventarioEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "inventario_id")
    private Long inventarioId;

    @ManyToOne(optional = false)
    @JoinColumn(name = "negocio_id", nullable = false)
    private NegocioEntity negocio;

    @ManyToOne(optional = false)
    @JoinColumn(name = "producto_id", nullable = false)
    private ProductoEntity producto;

    @Column(nullable = false)
    private Integer cantidad = 0;

    @Column(name = "cantidad_minima")
    private Integer cantidadMinima = 0;

    @Column(name = "precio_venta", precision = 10, scale = 2)
    private BigDecimal precioVenta;

    @Column(name = "en_venta", nullable = false)
    private boolean enVenta = false;

    @Column(name = "en_oferta", nullable = false)
    private boolean enOferta = false;

    @Column(name = "precio_rebajado", precision = 10, scale = 2)
    private BigDecimal precioRebajado;

    @UpdateTimestamp
    @Column(name = "fecha_actualizacion")
    private LocalDateTime fechaActualizacion;


}

