package com.cursoserbatic.proyecto.locallyapp.transaccion.pedido.repository;

import com.cursoserbatic.proyecto.locallyapp.transaccion.pedido.model.PedidoEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PedidoRepository extends JpaRepository<PedidoEntity, Long> {
    
    List<PedidoEntity> findByEstado(PedidoEntity.EstadoPedido estado);
    
    List<PedidoEntity> findByNegocio_NegocioId(Long negocioId);
    
    List<PedidoEntity> findByProveedor_ProveedorId(Long proveedorId);
}

