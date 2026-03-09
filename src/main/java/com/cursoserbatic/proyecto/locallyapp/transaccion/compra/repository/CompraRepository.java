package com.cursoserbatic.proyecto.locallyapp.transaccion.compra.repository;

import com.cursoserbatic.proyecto.locallyapp.transaccion.compra.model.CompraEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CompraRepository extends JpaRepository<CompraEntity, Long>{

    List<CompraEntity> findByEstado(CompraEntity.EstadoCompra estado);
    
    List<CompraEntity> findByCliente_ClienteId(Long clienteId);

}
