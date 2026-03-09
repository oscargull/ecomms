package com.cursoserbatic.proyecto.locallyapp.transaccion.compra.model;

import com.cursoserbatic.proyecto.locallyapp.negocio.model.NegocioEntity;
import com.cursoserbatic.proyecto.locallyapp.producto.model.ProductoEntity;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;

@Entity
@Table(name = "compra_items")
@Getter @Setter
@NoArgsConstructor
public class CompraItemEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "compra_item_id")
    private Long compraItemId;

    @ManyToOne(optional = false)
    @JoinColumn(name = "compra_id", nullable = false)
    private CompraEntity compra;

    @ManyToOne(optional = false)
    @JoinColumn(name = "producto_id", nullable = false)
    private ProductoEntity producto;

    @ManyToOne(optional = false)
    @JoinColumn(name = "negocio_id", nullable = false)
    private NegocioEntity negocio;

    @Column(name = "cantidad", nullable = false)
    private Integer cantidad = 1;

    @Column(name = "precio_unitario", nullable = false, precision = 10, scale = 2)
    private BigDecimal precioUnitario;

    @Column(name = "precio_subtotal", nullable = false, precision = 10, scale = 2)
    private BigDecimal precioSubtotal;

    @Column(name = "aprobado")
    private Boolean aprobado = Boolean.FALSE;

    public CompraItemEntity(CompraEntity compra, ProductoEntity producto, NegocioEntity negocio, Integer cantidad, BigDecimal precioUnitario) {
        this.compra = compra;
        this.producto = producto;
        this.negocio = negocio;
        this.cantidad = cantidad;
        this.precioUnitario = precioUnitario;
        this.precioSubtotal = precioUnitario.multiply(BigDecimal.valueOf(cantidad));
        this.aprobado = Boolean.FALSE;
    }
}

