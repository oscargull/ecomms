package com.cursoserbatic.proyecto.locallyapp.proveedor.model;

import org.springframework.stereotype.Component;

@Component
public class ProveedorMapper {

    public ProveedorDTO toDTO(ProveedorEntity entity) {
        if (entity == null) {
            return null;
        }

        ProveedorDTO dto = new ProveedorDTO();
        dto.setProveedorId(entity.getProveedorId());
        dto.setNombre(entity.getNombre());
        dto.setTipo(entity.getTipo());
        dto.setDistanciaAZamora(entity.getDistanciaAZamora());
        dto.setDireccion(entity.getDireccion());
        dto.setCiudad(entity.getCiudad());
        dto.setCodigoPostal(entity.getCodigoPostal());
        dto.setPais(entity.getPais());
        dto.setTelefono(entity.getTelefono());
        dto.setSitioWeb(entity.getSitioWeb());
        dto.setEmail(entity.getEmail());
        dto.setContactoNombre(entity.getContactoNombre());
        dto.setIndiceEfectividad(entity.getIndiceEfectividad());
        dto.setCostoEnvioMinimo(entity.getCostoEnvioMinimo());
        dto.setCostoEnvioBase(entity.getCostoEnvioBase());
        dto.setPedidoPrecioMinimo(entity.getPedidoPrecioMinimo());
        dto.setPedidoCantidadMinima(entity.getPedidoCantidadMinima());
        dto.setValoracionPromedio(entity.getValoracionPromedio());
        dto.setTotalValoraciones(entity.getTotalValoraciones());
        dto.setActivo(entity.getActivo());

        return dto;
    }

    public ProveedorEntity toEntity(ProveedorDTO dto) {
        if (dto == null) {
            return null;
        }

        ProveedorEntity entity = new ProveedorEntity();
        entity.setProveedorId(dto.getProveedorId());
        entity.setNombre(dto.getNombre());
        entity.setTipo(dto.getTipo());
        entity.setDistanciaAZamora(dto.getDistanciaAZamora());
        entity.setDireccion(dto.getDireccion());
        entity.setCiudad(dto.getCiudad());
        entity.setCodigoPostal(dto.getCodigoPostal());
        entity.setPais(dto.getPais());
        entity.setTelefono(dto.getTelefono());
        entity.setSitioWeb(dto.getSitioWeb());
        entity.setEmail(dto.getEmail());
        entity.setContactoNombre(dto.getContactoNombre());
        entity.setIndiceEfectividad(dto.getIndiceEfectividad());
        entity.setCostoEnvioMinimo(dto.getCostoEnvioMinimo());
        entity.setCostoEnvioBase(dto.getCostoEnvioBase());
        entity.setPedidoPrecioMinimo(dto.getPedidoPrecioMinimo());
        entity.setPedidoCantidadMinima(dto.getPedidoCantidadMinima());
        entity.setValoracionPromedio(dto.getValoracionPromedio());
        entity.setTotalValoraciones(dto.getTotalValoraciones());
        entity.setActivo(dto.getActivo());

        return entity;
    }

    // actualiza una entidad existente con los valores de otra entidad
    public void actualizarEntidad(ProveedorEntity entidadExistente, ProveedorEntity entidadActualizada) {
        if (entidadExistente == null || entidadActualizada == null) {
            return;
        }
        entidadExistente.setNombre(entidadActualizada.getNombre());
        entidadExistente.setTipo(entidadActualizada.getTipo());
        entidadExistente.setDistanciaAZamora(entidadActualizada.getDistanciaAZamora());
        entidadExistente.setDireccion(entidadActualizada.getDireccion());
        entidadExistente.setCiudad(entidadActualizada.getCiudad());
        entidadExistente.setCodigoPostal(entidadActualizada.getCodigoPostal());
        entidadExistente.setPais(entidadActualizada.getPais());
        entidadExistente.setTelefono(entidadActualizada.getTelefono());
        entidadExistente.setSitioWeb(entidadActualizada.getSitioWeb());
        entidadExistente.setEmail(entidadActualizada.getEmail());
        entidadExistente.setContactoNombre(entidadActualizada.getContactoNombre());
        entidadExistente.setIndiceEfectividad(entidadActualizada.getIndiceEfectividad());
        entidadExistente.setCostoEnvioMinimo(entidadActualizada.getCostoEnvioMinimo());
        entidadExistente.setCostoEnvioBase(entidadActualizada.getCostoEnvioBase());
        entidadExistente.setPedidoPrecioMinimo(entidadActualizada.getPedidoPrecioMinimo());
        entidadExistente.setPedidoCantidadMinima(entidadActualizada.getPedidoCantidadMinima());
        entidadExistente.setValoracionPromedio(entidadActualizada.getValoracionPromedio());
        entidadExistente.setTotalValoraciones(entidadActualizada.getTotalValoraciones());
        entidadExistente.setActivo(entidadActualizada.getActivo());
    }
}

