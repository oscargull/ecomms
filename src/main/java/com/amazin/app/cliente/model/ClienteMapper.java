package com.amazin.app.customer.model;

import com.amazin.app.location.dto.LocationMapper;
import com.amazin.app.location.model.LocationEntity;
import org.springframework.stereotype.Component;

@Component
public class CustomerMapper {

    private final LocationMapper locationMapper;

    public CustomerMapper(LocationMapper locationMapper) {
        this.locationMapper = locationMapper;
    }

    public CustomerDTO toDTO(CustomerEntity entity) {
        if (entity == null) {
            return null;
        }

        CustomerDTO dto = new CustomerDTO();
        dto.setCustomerId(entity.getCustomerId());
        dto.setUserId(entity.getUser() != null ? (long) entity.getUser().getUser_id() : null);
        dto.setName(entity.getName());
        dto.setLastNames(entity.getLastNames());
        dto.setPhone(entity.getPhone());

        LocationEntity location = entity.getLocation();
        dto.setLocation(locationMapper.toDTO(location));
        if (location != null) {
            dto.setLatitude(location.getLatitude());
            dto.setLongitude(location.getLongitude());
            dto.setAddress(location.getFullAddress());
            dto.setCity(location.getCity());
            dto.setPostalCode(location.getPostalCode());
            dto.setCountry(location.getCountry());
        }

        return dto;
    }

    public CustomerEntity toEntity(CustomerDTO dto) {
        if (dto == null) {
            return null;
        }

        CustomerEntity entity = new CustomerEntity();
        entity.setCustomerId(dto.getCustomerId());
        entity.setName(dto.getName());
        entity.setLastNames(dto.getLastNames());
        entity.setPhone(dto.getPhone());
        entity.setLocation(buildLocationFromDTO(dto));
        return entity;
    }

    private LocationEntity buildLocationFromDTO(CustomerDTO dto) {
        LocationEntity location = locationMapper.toEntity(dto.getLocation());
        if (location != null) {
            mergeLegacyFields(dto, location);
            return location;
        }
        if (dto.getLatitude() == null
                && dto.getLongitude() == null
                && dto.getAddress() == null
                && dto.getCity() == null
                && dto.getPostalCode() == null
                && dto.getCountry() == null) {
            return null;
        }
        LocationEntity fallback = new LocationEntity();
        mergeLegacyFields(dto, fallback);
        return fallback;
    }

    private void mergeLegacyFields(CustomerDTO dto, LocationEntity location) {
        if (dto.getLatitude() != null) {
            location.setLatitude(dto.getLatitude());
        }
        if (dto.getLongitude() != null) {
            location.setLongitude(dto.getLongitude());
        }
        if (dto.getAddress() != null) {
            location.setFullAddress(dto.getAddress());
        }
        if (dto.getCity() != null) {
            location.setCity(dto.getCity());
        }
        if (dto.getPostalCode() != null) {
            location.setPostalCode(dto.getPostalCode());
        }
        if (dto.getCountry() != null) {
            location.setCountry(dto.getCountry());
        }
    }
}
