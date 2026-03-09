package com.cursoserbatic.proyecto.locallyapp.proveedor.model;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "proveedores")
@Getter @Setter
@NoArgsConstructor
public class ProveedorEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "proveedor_id")
    private Long proveedorId;

    @Column(name = "nombre", nullable = false, length = 100)
    private String nombre;

    @Enumerated(EnumType.STRING)
    @Column(name = "tipo", nullable = false, length = 50)
    private TipoProveedor tipo = TipoProveedor.otros;

    @Column(name = "distancia_a_zamora", precision = 5, scale = 2)
    private BigDecimal distanciaAZamora;

    @Column(name = "direccion", length = 255)
    private String direccion;

    @Column(name = "ciudad", length = 100)
    private String ciudad;

    @Column(name = "codigo_postal", length = 20)
    private String codigoPostal;

    @Column(name = "pais", length = 100)
    private String pais;

    @Column(name = "telefono", length = 20)
    private String telefono;

    @Column(name = "sitio_web", length = 255)
    private String sitioWeb;

    @Column(name = "email", length = 100)
    private String email;

    @Column(name = "contacto_nombre", length = 100)
    private String contactoNombre;

    @Column(name = "indice_efectividad", precision = 3, scale = 2)
    private BigDecimal indiceEfectividad = BigDecimal.valueOf(1.00);

    @Column(name = "costo_envio_minimo", precision = 8, scale = 2)
    private BigDecimal costoEnvioMinimo;

    @Column(name = "costo_envio_base", precision = 8, scale = 2)
    private BigDecimal costoEnvioBase;

    @Column(name = "pedido_precio_minimo", precision = 8, scale = 2)
    private BigDecimal pedidoPrecioMinimo;

    @Column(name = "pedido_cantidad_minima")
    private Integer pedidoCantidadMinima;

    @Column(name = "valoracion_promedio", precision = 3, scale = 2)
    private BigDecimal valoracionPromedio = BigDecimal.ZERO;

    @Column(name = "total_valoraciones")
    private Integer totalValoraciones = 0;

    @Column(name = "activo")
    private Boolean activo = true;

    @CreationTimestamp
    @Column(name = "fecha_creacion", updatable = false)
    private LocalDateTime fechaCreacion;

    @UpdateTimestamp
    @Column(name = "ultima_actualizacion")
    private LocalDateTime ultimaActualizacion;

    public ProveedorEntity(String nombre) {
        this.nombre = nombre;
    }

    public enum TipoProveedor {
        alimentacion,
        bebidas,
        limpieza,
        farmacia,
        perfumeria,
        electronica,
        hogar,
        jardin,
        ropa,
        juguetes,
        otros
    }
}

