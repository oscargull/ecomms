package com.cursoserbatic.proyecto.locallyapp.usuario.model;

import org.springframework.stereotype.Component;

@Component
public class RoleMapper {

    public RoleDTO toDTO(RoleEntity entity) {
        if (entity == null) {
            return null;
        }

        RoleDTO dto = new RoleDTO();
        dto.setId(entity.getId());
        dto.setName(entity.getName());

        return dto;
    }

    public RoleEntity toEntity(RoleDTO dto) {
        if (dto == null) {
            return null;
        }

        RoleEntity entity = new RoleEntity();
        entity.setId(dto.getId());
        entity.setName(dto.getName());

        return entity;
    }
}

