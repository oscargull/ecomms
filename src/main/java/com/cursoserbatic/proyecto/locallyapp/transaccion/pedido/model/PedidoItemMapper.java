package com.cursoserbatic.proyecto.locallyapp.transaccion.pedido.model;

import org.springframework.stereotype.Component;

@Component
public class PedidoItemMapper {

    public PedidoItemDTO toDTO(PedidoItemEntity entity) {
        if (entity == null) {
            return null;
        }

        PedidoItemDTO dto = new PedidoItemDTO();
        dto.setPedidoItemId(entity.getPedidoItemId());
        dto.setPedidoId(entity.getPedido() != null ? entity.getPedido().getPedidoId() : null);
        dto.setProductoId(entity.getProducto() != null ? entity.getProducto().getProductoId() : null);
        dto.setCantidad(entity.getCantidad());
        dto.setPrecioUnitario(entity.getPrecioUnitario());
        dto.setPrecioSubtotal(entity.getPrecioSubtotal());

        return dto;
    }

    public PedidoItemEntity toEntity(PedidoItemDTO dto) {
        if (dto == null) {
            return null;
        }

        PedidoItemEntity entity = new PedidoItemEntity();
        entity.setPedidoItemId(dto.getPedidoItemId());
        entity.setCantidad(dto.getCantidad());
        entity.setPrecioUnitario(dto.getPrecioUnitario());
        entity.setPrecioSubtotal(dto.getPrecioSubtotal());

        return entity;
    }
}

