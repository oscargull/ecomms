package com.cursoserbatic.proyecto.locallyapp.negocio.model;

import com.cursoserbatic.proyecto.locallyapp.proveedor.model.ProveedorEntity;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(
    name = "negocio_proveedores",
    uniqueConstraints = @UniqueConstraint(
        name = "uk_negocio_proveedor",
        columnNames = {"negocio_id", "proveedor_id"}
    )
)
@Getter
@Setter
public class NegocioProveedoresEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "negocio_proveedor_id")
    private Long negocioProveedorId;

    @ManyToOne(optional = false)
    @JoinColumn(name = "negocio_id", nullable = false)
    private NegocioEntity negocio;

    @ManyToOne(optional = false)
    @JoinColumn(name = "proveedor_id", nullable = false)
    private ProveedorEntity proveedor;
}


