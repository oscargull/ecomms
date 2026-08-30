package com.amazin.app.location.service;

import com.amazin.app.location.dto.LocationDTO;
import com.amazin.app.location.dto.LocationMapper;
import com.amazin.app.location.model.LocationEntity;
import com.amazin.app.location.repository.LocationRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class LocationService {

    private final LocationRepository locationRepository;
    private final LocationMapper locationMapper;

    public LocationService(LocationRepository locationRepository,
                               LocationMapper locationMapper) {
        this.locationRepository = locationRepository;
        this.locationMapper = locationMapper;
    }

    public LocationEntity createLocation(LocationDTO dto) {
        LocationEntity entity = locationMapper.toEntity(dto);
        return locationRepository.save(entity);
    }

    public LocationEntity updateLocation(LocationEntity existing, LocationDTO dto) {
        if (existing == null) {
            existing = new LocationEntity();
        }
        locationMapper.copy(dto, existing);
        return locationRepository.save(existing);
    }

    public LocationEntity assignFromDTO(LocationDTO dto, LocationEntity existing) {
        if (dto == null) {
            return existing;
        }
        if (existing == null) {
            existing = new LocationEntity();
        }
        locationMapper.copy(dto, existing);
        return existing;
    }

    public LocationEntity merge(LocationEntity destino, LocationEntity origen) {
        if (origen == null) {
            return destino;
        }
        if (destino == null) {
            destino = new LocationEntity();
        }
        destino.setLatitude(origen.getLatitude());
        destino.setLongitude(origen.getLongitude());
        destino.setFullAddress(origen.getFullAddress());
        destino.setCity(origen.getCity());
        destino.setStatus(origen.getStatus());
        destino.setPostalCode(origen.getPostalCode());
        destino.setCountry(origen.getCountry());
        destino.setNeighborhood(origen.getNeighborhood());
        destino.setReference(origen.getReference());
        return destino;
    }
}

