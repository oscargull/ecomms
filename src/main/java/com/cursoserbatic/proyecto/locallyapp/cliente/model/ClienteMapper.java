package com.cursoserbatic.proyecto.locallyapp.cliente.model;

import com.cursoserbatic.proyecto.locallyapp.localizacion.dto.LocalizacionMapper;
import com.cursoserbatic.proyecto.locallyapp.localizacion.model.LocalizacionEntity;
import org.springframework.stereotype.Component;

@Component
public class ClienteMapper {

    private final LocalizacionMapper localizacionMapper;

    public ClienteMapper(LocalizacionMapper localizacionMapper) {
        this.localizacionMapper = localizacionMapper;
    }

    public ClienteDTO toDTO(ClienteEntity entity) {
        if (entity == null) {
            return null;
        }

        ClienteDTO dto = new ClienteDTO();
        dto.setClienteId(entity.getClienteId());
        dto.setUsuarioId(entity.getUsuario() != null ? (long) entity.getUsuario().getUsuario_id() : null);
        dto.setNombre(entity.getNombre());
        dto.setApellidos(entity.getApellidos());
        dto.setTelefono(entity.getTelefono());

        LocalizacionEntity localizacion = entity.getLocalizacion();
        dto.setLocalizacion(localizacionMapper.toDTO(localizacion));
        if (localizacion != null) {
            dto.setLatitud(localizacion.getLatitud());
            dto.setLongitud(localizacion.getLongitud());
            dto.setDireccion(localizacion.getDireccionCompleta());
            dto.setCiudad(localizacion.getCiudad());
            dto.setCodigoPostal(localizacion.getCodigoPostal());
            dto.setPais(localizacion.getPais());
        }

        return dto;
    }

    public ClienteEntity toEntity(ClienteDTO dto) {
        if (dto == null) {
            return null;
        }

        ClienteEntity entity = new ClienteEntity();
        entity.setClienteId(dto.getClienteId());
        entity.setNombre(dto.getNombre());
        entity.setApellidos(dto.getApellidos());
        entity.setTelefono(dto.getTelefono());
        entity.setLocalizacion(buildLocalizacionFromDTO(dto));
        return entity;
    }

    private LocalizacionEntity buildLocalizacionFromDTO(ClienteDTO dto) {
        LocalizacionEntity localizacion = localizacionMapper.toEntity(dto.getLocalizacion());
        if (localizacion != null) {
            mergeLegacyFields(dto, localizacion);
            return localizacion;
        }
        if (dto.getLatitud() == null
                && dto.getLongitud() == null
                && dto.getDireccion() == null
                && dto.getCiudad() == null
                && dto.getCodigoPostal() == null
                && dto.getPais() == null) {
            return null;
        }
        LocalizacionEntity fallback = new LocalizacionEntity();
        mergeLegacyFields(dto, fallback);
        return fallback;
    }

    private void mergeLegacyFields(ClienteDTO dto, LocalizacionEntity localizacion) {
        if (dto.getLatitud() != null) {
            localizacion.setLatitud(dto.getLatitud());
        }
        if (dto.getLongitud() != null) {
            localizacion.setLongitud(dto.getLongitud());
        }
        if (dto.getDireccion() != null) {
            localizacion.setDireccionCompleta(dto.getDireccion());
        }
        if (dto.getCiudad() != null) {
            localizacion.setCiudad(dto.getCiudad());
        }
        if (dto.getCodigoPostal() != null) {
            localizacion.setCodigoPostal(dto.getCodigoPostal());
        }
        if (dto.getPais() != null) {
            localizacion.setPais(dto.getPais());
        }
    }
}
