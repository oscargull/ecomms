package com.cursoserbatic.proyecto.locallyapp.transaccion.pedido.service;

import com.cursoserbatic.proyecto.locallyapp.transaccion.pedido.model.PedidoEntity;

import java.util.List;
import java.util.Optional;

public interface PedidoServiceInterface {
    
    PedidoEntity crearPedido(PedidoEntity pedido);
    
    PedidoEntity actualizarPedido(Long id, PedidoEntity pedidoActualizado);
    
    void eliminarPedido(Long id);
    
    List<PedidoEntity> listarPedidos();
    
    List<PedidoEntity> listarPorEstado(PedidoEntity.EstadoPedido estado);
    
    List<PedidoEntity> listarPorNegocio(Long negocioId);
    
    List<PedidoEntity> listarPorProveedor(Long proveedorId);
    
    Optional<PedidoEntity> obtenerPorId(Long id);
}

