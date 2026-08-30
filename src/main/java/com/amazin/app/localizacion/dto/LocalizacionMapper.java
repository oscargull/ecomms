package com.amazin.app.location.dto;

import com.amazin.app.location.model.LocationEntity;
import org.springframework.stereotype.Component;

@Component
public class LocationMapper {

    public LocationDTO toDTO(LocationEntity entity) {
        if (entity == null) {
            return null;
        }
        LocationDTO dto = new LocationDTO();
        dto.setId(entity.getId());
        dto.setLatitude(entity.getLatitude());
        dto.setLongitude(entity.getLongitude());
        dto.setFullAddress(entity.getFullAddress());
        dto.setCity(entity.getCity());
        dto.setStatus(entity.getStatus());
        dto.setPostalCode(entity.getPostalCode());
        dto.setCountry(entity.getCountry());
        dto.setNeighborhood(entity.getNeighborhood());
        dto.setReference(entity.getReference());
        return dto;
    }

    public LocationEntity toEntity(LocationDTO dto) {
        if (dto == null) {
            return null;
        }
        LocationEntity entity = new LocationEntity();
        entity.setId(dto.getId());
        copy(dto, entity);
        return entity;
    }

    public void copy(LocationDTO dto, LocationEntity target) {
        if (dto == null || target == null) {
            return;
        }
        target.setLatitude(dto.getLatitude());
        target.setLongitude(dto.getLongitude());
        target.setFullAddress(dto.getFullAddress());
        target.setCity(dto.getCity());
        target.setStatus(dto.getStatus());
        target.setPostalCode(dto.getPostalCode());
        target.setCountry(dto.getCountry());
        target.setNeighborhood(dto.getNeighborhood());
        target.setReference(dto.getReference());
    }
}

