package com.cursoserbatic.proyecto.locallyapp.cliente.model;

import com.cursoserbatic.proyecto.locallyapp.producto.model.ProductoEntity;
import jakarta.persistence.Column;
import jakarta.persistence.EmbeddedId;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.MapsId;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "cliente_favoritos")
@Getter
@Setter
@NoArgsConstructor
public class ClienteFavoritoEntity {

    @EmbeddedId
    private ClienteFavoritoId id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @MapsId("clienteId")
    @JoinColumn(name = "cliente_id", nullable = false)
    private ClienteEntity cliente;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @MapsId("productoId")
    @JoinColumn(name = "producto_id", nullable = false)
    private ProductoEntity producto;

    @CreationTimestamp
    @Column(name = "fecha_agregado", updatable = false)
    private LocalDateTime fechaAgregado;
}


