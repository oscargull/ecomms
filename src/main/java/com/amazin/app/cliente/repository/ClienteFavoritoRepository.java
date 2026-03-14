package com.amazin.app.cliente.repository;

import com.amazin.app.cliente.model.ClienteEntity;
import com.amazin.app.cliente.model.ClienteFavoritoEntity;
import com.amazin.app.cliente.model.ClienteFavoritoId;
import com.amazin.app.producto.model.ProductoEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ClienteFavoritoRepository extends JpaRepository<ClienteFavoritoEntity, ClienteFavoritoId> {

    List<ClienteFavoritoEntity> findByCliente(ClienteEntity cliente);

    boolean existsByClienteAndProducto(ClienteEntity cliente, ProductoEntity producto);

    void deleteByClienteAndProducto(ClienteEntity cliente, ProductoEntity producto);
}


