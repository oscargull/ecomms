package com.cursoserbatic.proyecto.locallyapp.usuario.model;

import org.springframework.stereotype.Component;

@Component
public class UsuarioMapper {

    public UsuarioDTO toDTO(UsuarioEntity entity) {
        if (entity == null) {
            return null;
        }

        UsuarioDTO dto = new UsuarioDTO();
        dto.setUsuarioId(entity.getUsuario_id());
        dto.setUsername(entity.getUsername());
        dto.setPassword(entity.getPassword());
        dto.setNombre(entity.getNombre());
        dto.setEmail(entity.getEmail());
        dto.setActivo(entity.getActivo());
        dto.setIsPremium(entity.getIsPremium());
        
        if (entity.getRoles() != null && !entity.getRoles().isEmpty()) {
            java.util.List<String> roleNames = entity.getRoles().stream()
                .map(role -> role.getName())
                .collect(java.util.stream.Collectors.toList());
            dto.setRoles(roleNames);
        }

        return dto;
    }

    public UsuarioEntity toEntity(UsuarioDTO dto) {
        if (dto == null) {
            return null;
        }

        UsuarioEntity entity = new UsuarioEntity();
        entity.setUsuario_id(dto.getUsuarioId());
        entity.setUsername(dto.getUsername());
        entity.setPassword(dto.getPassword());
        entity.setNombre(dto.getNombre());
        entity.setEmail(dto.getEmail());
        entity.setActivo(dto.getActivo());
        entity.setIsPremium(dto.getIsPremium());

        return entity;
    }
}

