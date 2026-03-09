package com.cursoserbatic.proyecto.locallyapp.transaccion.pedido.model;

import org.springframework.stereotype.Component;

@Component
public class PedidoMapper {

    public PedidoDTO toDTO(PedidoEntity entity) {
        if (entity == null) {
            return null;
        }

        PedidoDTO dto = new PedidoDTO();
        dto.setPedidoId(entity.getPedidoId());
        dto.setNegocioId(entity.getNegocio() != null ? entity.getNegocio().getNegocioId() : null);
        dto.setProveedorId(entity.getProveedor() != null ? entity.getProveedor().getProveedorId() : null);
        dto.setEstado(entity.getEstado());
        dto.setFechaPedido(entity.getFechaPedido());
        dto.setFechaEntregaEsperada(entity.getFechaEntregaEsperada());
        dto.setFechaEntregaReal(entity.getFechaEntregaReal());
        dto.setDescripcion(entity.getDescripcion());
        dto.setPrecioTotal(entity.getPrecioTotal());
        dto.setTiempoEntregaEstimado(entity.getTiempoEntregaEstimado());
        dto.setTiempoEntregaReal(entity.getTiempoEntregaReal());
        dto.setEstadoEntrega(entity.getEstadoEntrega());

        return dto;
    }

    public PedidoEntity toEntity(PedidoDTO dto) {
        if (dto == null) {
            return null;
        }

        PedidoEntity entity = new PedidoEntity();
        entity.setPedidoId(dto.getPedidoId());
        entity.setEstado(dto.getEstado());
        entity.setFechaPedido(dto.getFechaPedido());
        entity.setFechaEntregaEsperada(dto.getFechaEntregaEsperada());
        entity.setFechaEntregaReal(dto.getFechaEntregaReal());
        entity.setDescripcion(dto.getDescripcion());
        entity.setPrecioTotal(dto.getPrecioTotal());

        return entity;
    }
}

