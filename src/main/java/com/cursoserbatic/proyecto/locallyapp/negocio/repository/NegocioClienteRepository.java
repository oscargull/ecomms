package com.cursoserbatic.proyecto.locallyapp.negocio.repository;

import com.cursoserbatic.proyecto.locallyapp.negocio.model.NegocioClienteEntity;
import com.cursoserbatic.proyecto.locallyapp.negocio.model.NegocioEntity;
import com.cursoserbatic.proyecto.locallyapp.cliente.model.ClienteEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface NegocioClienteRepository extends JpaRepository<NegocioClienteEntity, Long> {

    List<NegocioClienteEntity> findByNegocio(NegocioEntity negocio);

    Optional<NegocioClienteEntity> findByNegocioAndCliente(NegocioEntity negocio, ClienteEntity cliente);
}


