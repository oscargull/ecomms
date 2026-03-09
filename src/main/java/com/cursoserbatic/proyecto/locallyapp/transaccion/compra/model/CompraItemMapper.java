package com.cursoserbatic.proyecto.locallyapp.transaccion.compra.model;

import org.springframework.stereotype.Component;

@Component
public class CompraItemMapper {

    public CompraItemDTO toDTO(CompraItemEntity entity) {
        if (entity == null) {
            return null;
        }

        CompraItemDTO dto = new CompraItemDTO();
        dto.setCompraItemId(entity.getCompraItemId());
        dto.setCompraId(entity.getCompra() != null ? entity.getCompra().getCompraId() : null);
        dto.setProductoId(entity.getProducto() != null ? entity.getProducto().getProductoId() : null);
        dto.setNegocioId(entity.getNegocio() != null ? entity.getNegocio().getNegocioId() : null);
        dto.setCantidad(entity.getCantidad());
        dto.setPrecioUnitario(entity.getPrecioUnitario());
        dto.setPrecioSubtotal(entity.getPrecioSubtotal());
        dto.setAprobado(Boolean.TRUE.equals(entity.getAprobado()));
        dto.setCompraEstado(entity.getCompra() != null ? entity.getCompra().getEstado() : null);
        dto.setDireccionEntrega(entity.getCompra() != null ? entity.getCompra().getDireccionEntrega() : null);
        dto.setClienteId(entity.getCompra() != null && entity.getCompra().getCliente() != null ? entity.getCompra().getCliente().getClienteId() : null);
        dto.setClienteNombre(entity.getCompra() != null && entity.getCompra().getCliente() != null ? entity.getCompra().getCliente().getNombre() : null);
        dto.setProductoTitulo(entity.getProducto() != null ? entity.getProducto().getTitulo() : null);

        return dto;
    }

    public CompraItemEntity toEntity(CompraItemDTO dto) {
        if (dto == null) {
            return null;
        }

        CompraItemEntity entity = new CompraItemEntity();
        entity.setCompraItemId(dto.getCompraItemId());
        entity.setCantidad(dto.getCantidad());
        entity.setPrecioUnitario(dto.getPrecioUnitario());
        entity.setPrecioSubtotal(dto.getPrecioSubtotal());
        entity.setAprobado(dto.getAprobado());

        return entity;
    }
}

