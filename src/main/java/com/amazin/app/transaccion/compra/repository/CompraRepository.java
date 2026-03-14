package com.amazin.app.transaccion.compra.repository;

import com.amazin.app.transaccion.compra.model.CompraEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CompraRepository extends JpaRepository<CompraEntity, Long>{

    List<CompraEntity> findByEstado(CompraEntity.EstadoCompra estado);
    
    List<CompraEntity> findByCliente_ClienteId(Long clienteId);

}
