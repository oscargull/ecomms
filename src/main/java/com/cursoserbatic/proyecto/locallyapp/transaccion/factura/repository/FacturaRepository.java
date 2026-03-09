package com.cursoserbatic.proyecto.locallyapp.transaccion.factura.repository;

import com.cursoserbatic.proyecto.locallyapp.transaccion.factura.model.FacturaEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface FacturaRepository extends JpaRepository<FacturaEntity, Long> {

    Optional<FacturaEntity> findByNumero(String numero);
}


