package com.cursoserbatic.proyecto.locallyapp.transaccion.factura.model;

import com.cursoserbatic.proyecto.locallyapp.transaccion.compra.model.CompraEntity;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "facturas")
@Getter
@Setter
@NoArgsConstructor
public class FacturaEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "factura_id")
    private Long facturaId;

    @OneToOne(optional = false)
    @JoinColumn(name = "compra_id", nullable = false, unique = true)
    private CompraEntity compra;

    @Column(name = "numero", unique = true, length = 60)
    private String numero;

    @Column(name = "fecha_emision")
    private LocalDateTime fechaEmision;

    @Column(name = "metodo_pago", length = 50)
    private String metodoPago;

    @Column(name = "subtotal", precision = 10, scale = 2)
    private BigDecimal subtotal = BigDecimal.ZERO;

    @Column(name = "delivery_cost", precision = 10, scale = 2)
    private BigDecimal deliveryCost = BigDecimal.ZERO;

    @Column(name = "total", precision = 10, scale = 2)
    private BigDecimal total = BigDecimal.ZERO;

    @Column(name = "direccion_facturacion", length = 255)
    private String direccionFacturacion;

    @Column(name = "notas", length = 500)
    private String notas;

    @Column(name = "contacto_nombre", length = 120)
    private String contactoNombre;

    @Column(name = "contacto_email", length = 120)
    private String contactoEmail;

    @Column(name = "contacto_telefono", length = 40)
    private String contactoTelefono;

    @OneToMany(mappedBy = "factura", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<FacturaLineaEntity> lineas = new ArrayList<>();
}


