package com.amazin.app.transaccion.factura.repository;

import com.amazin.app.transaccion.factura.model.FacturaLineaEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface FacturaLineaRepository extends JpaRepository<FacturaLineaEntity, Long> {
}


