package com.cursoserbatic.proyecto.locallyapp.cliente.repository;

import com.cursoserbatic.proyecto.locallyapp.cliente.model.ClienteEntity;
import com.cursoserbatic.proyecto.locallyapp.cliente.model.ClienteFavoritoEntity;
import com.cursoserbatic.proyecto.locallyapp.cliente.model.ClienteFavoritoId;
import com.cursoserbatic.proyecto.locallyapp.producto.model.ProductoEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ClienteFavoritoRepository extends JpaRepository<ClienteFavoritoEntity, ClienteFavoritoId> {

    List<ClienteFavoritoEntity> findByCliente(ClienteEntity cliente);

    boolean existsByClienteAndProducto(ClienteEntity cliente, ProductoEntity producto);

    void deleteByClienteAndProducto(ClienteEntity cliente, ProductoEntity producto);
}


