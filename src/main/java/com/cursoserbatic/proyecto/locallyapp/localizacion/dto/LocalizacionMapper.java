package com.cursoserbatic.proyecto.locallyapp.localizacion.dto;

import com.cursoserbatic.proyecto.locallyapp.localizacion.model.LocalizacionEntity;
import org.springframework.stereotype.Component;

@Component
public class LocalizacionMapper {

    public LocalizacionDTO toDTO(LocalizacionEntity entity) {
        if (entity == null) {
            return null;
        }
        LocalizacionDTO dto = new LocalizacionDTO();
        dto.setId(entity.getId());
        dto.setLatitud(entity.getLatitud());
        dto.setLongitud(entity.getLongitud());
        dto.setDireccionCompleta(entity.getDireccionCompleta());
        dto.setCiudad(entity.getCiudad());
        dto.setEstado(entity.getEstado());
        dto.setCodigoPostal(entity.getCodigoPostal());
        dto.setPais(entity.getPais());
        dto.setBarrio(entity.getBarrio());
        dto.setReferencia(entity.getReferencia());
        return dto;
    }

    public LocalizacionEntity toEntity(LocalizacionDTO dto) {
        if (dto == null) {
            return null;
        }
        LocalizacionEntity entity = new LocalizacionEntity();
        entity.setId(dto.getId());
        copy(dto, entity);
        return entity;
    }

    public void copy(LocalizacionDTO dto, LocalizacionEntity target) {
        if (dto == null || target == null) {
            return;
        }
        target.setLatitud(dto.getLatitud());
        target.setLongitud(dto.getLongitud());
        target.setDireccionCompleta(dto.getDireccionCompleta());
        target.setCiudad(dto.getCiudad());
        target.setEstado(dto.getEstado());
        target.setCodigoPostal(dto.getCodigoPostal());
        target.setPais(dto.getPais());
        target.setBarrio(dto.getBarrio());
        target.setReferencia(dto.getReferencia());
    }
}

