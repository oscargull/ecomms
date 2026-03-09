package com.cursoserbatic.proyecto.locallyapp.transaccion.compra.model;

import org.springframework.stereotype.Component;

@Component
public class CompraMapper {

    public CompraDTO toDTO(CompraEntity entity) {
        if (entity == null) {
            return null;
        }

        CompraDTO dto = new CompraDTO();
        dto.setCompraId(entity.getCompraId());
        dto.setClienteId(entity.getCliente() != null ? entity.getCliente().getClienteId() : null);
        dto.setEstado(entity.getEstado());
        dto.setFechaCompra(entity.getFechaCompra());
        dto.setFechaEntregaEsperada(entity.getFechaEntregaEsperada());
        dto.setFechaEntregaReal(entity.getFechaEntregaReal());
        dto.setPrecioTotal(entity.getPrecioTotal());
        dto.setDescripcion(entity.getDescripcion());
        dto.setDireccionEntrega(entity.getDireccionEntrega());

        return dto;
    }

    public CompraEntity toEntity(CompraDTO dto) {
        if (dto == null) {
            return null;
        }

        CompraEntity entity = new CompraEntity();
        entity.setCompraId(dto.getCompraId());
        entity.setEstado(dto.getEstado());
        entity.setFechaCompra(dto.getFechaCompra());
        entity.setFechaEntregaEsperada(dto.getFechaEntregaEsperada());
        entity.setFechaEntregaReal(dto.getFechaEntregaReal());
        entity.setPrecioTotal(dto.getPrecioTotal());
        entity.setDescripcion(dto.getDescripcion());
        entity.setDireccionEntrega(dto.getDireccionEntrega());

        return entity;
    }
}

