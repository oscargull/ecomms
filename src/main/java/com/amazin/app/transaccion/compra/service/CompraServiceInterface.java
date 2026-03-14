package com.amazin.app.transaccion.compra.service;

import com.amazin.app.transaccion.compra.model.CompraEntity;

import java.util.List;
import java.util.Optional;

public interface CompraServiceInterface {
    CompraEntity crearCompra(CompraEntity compra);
    
    CompraEntity actualizarCompra(Long id, CompraEntity compraActualizado);
    
    void eliminarCompra(Long id);

    List<CompraEntity> listarCompras();
    
    List<CompraEntity> listarPorEstado(CompraEntity.EstadoCompra estado);
    
    List<CompraEntity> listarPorCliente(Long clienteId);
    
    Optional<CompraEntity> obtenerPorId(Long id);
}

