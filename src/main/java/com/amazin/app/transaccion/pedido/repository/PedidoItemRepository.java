package com.amazin.app.transaccion.pedido.repository;

import com.amazin.app.transaccion.pedido.model.PedidoItemEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PedidoItemRepository extends JpaRepository<PedidoItemEntity, Long> {
    
    List<PedidoItemEntity> findByPedido_PedidoId(Long pedidoId);
}

