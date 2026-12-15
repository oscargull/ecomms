package com.ecomms.app.user.model;

import org.springframework.stereotype.Component;

@Component
public class UserMapper {

    public UserDTO toDTO(UserEntity entity) {
        if (entity == null) {
            return null;
        }

        UserDTO dto = new UserDTO();
        dto.setUserId(entity.getUser_id());
        dto.setUsername(entity.getUsername());
        dto.setPassword(entity.getPassword());
        dto.setName(entity.getName());
        dto.setEmail(entity.getEmail());
        dto.setActive(entity.getActive());
        dto.setIsPremium(entity.getIsPremium());
        
        if (entity.getRoles() != null && !entity.getRoles().isEmpty()) {
            java.util.List<String> roleNames = entity.getRoles().stream()
                .map(role -> role.getName())
                .collect(java.util.stream.Collectors.toList());
            dto.setRoles(roleNames);
        }

        return dto;
    }

    public UserEntity toEntity(UserDTO dto) {
        if (dto == null) {
            return null;
        }

        UserEntity entity = new UserEntity();
        entity.setUser_id(dto.getUserId());
        entity.setUsername(dto.getUsername());
        entity.setPassword(dto.getPassword());
        entity.setName(dto.getName());
        entity.setEmail(dto.getEmail());
        entity.setActive(dto.getActive());
        entity.setIsPremium(dto.getIsPremium());

        return entity;
    }
}

