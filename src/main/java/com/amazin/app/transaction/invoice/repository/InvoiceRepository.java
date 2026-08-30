package com.amazin.app.transaccion.factura.repository;

import com.amazin.app.transaccion.factura.model.FacturaEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface FacturaRepository extends JpaRepository<FacturaEntity, Long> {

    Optional<FacturaEntity> findByNumero(String numero);
}


