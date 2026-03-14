package com.amazin.app.negocio.repository;

import com.amazin.app.negocio.model.NegocioClienteEntity;
import com.amazin.app.negocio.model.NegocioEntity;
import com.amazin.app.cliente.model.ClienteEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface NegocioClienteRepository extends JpaRepository<NegocioClienteEntity, Long> {

    List<NegocioClienteEntity> findByNegocio(NegocioEntity negocio);

    Optional<NegocioClienteEntity> findByNegocioAndCliente(NegocioEntity negocio, ClienteEntity cliente);
}


