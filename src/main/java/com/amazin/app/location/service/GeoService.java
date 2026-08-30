package com.amazin.app.location.service;

import com.amazin.app.customer.model.CustomerEntity;
import com.amazin.app.customer.repository.CustomerRepository;
import com.amazin.app.location.model.LocationEntity;
import com.amazin.app.location.repository.LocationRepository;
import com.amazin.app.business.dto.BusinessDTO;
import com.amazin.app.business.model.BusinessEntity;
import com.amazin.app.business.model.BusinessMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.Comparator;
import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional(readOnly = true)
public class GeoService {

    private final LocationRepository locationRepository;
    private final BusinessMapper businessMapper;
    private final CustomerRepository customerRepository;

    public GeoService(LocationRepository locationRepository,
                      BusinessMapper businessMapper,
                      CustomerRepository customerRepository) {
        this.locationRepository = locationRepository;
        this.businessMapper = businessMapper;
        this.customerRepository = customerRepository;
    }

    public List<BusinessDTO> findBusinessesNearby(Double latitude, Double longitude, Double radioKm) {
        List<BusinessEntity> businesses = locationRepository.findBusinessesWithinRadius(latitude, longitude, radioKm);
        return businesses.stream()
                .map(business -> buildBusinessDTOWithDistance(business, latitude, longitude))
                .sorted(Comparator.comparing(BusinessDTO::getDistanceKm, Comparator.nullsLast(Double::compare)))
                .collect(Collectors.toList());
    }

    public List<BusinessDTO> findBusinessesNearCustomer(Long customerId, Double radioKm) {
        CustomerEntity customer = customerRepository.findById(customerId)
                .orElseThrow(() -> new IllegalArgumentException("Customer not found: " + customerId));
        LocationEntity customerLocation = customer.getLocation();
        Double customerLat = customerLocation != null && customerLocation.getLatitude() != null
                ? customerLocation.getLatitude().doubleValue() : null;
        Double customerLon = customerLocation != null && customerLocation.getLongitude() != null
                ? customerLocation.getLongitude().doubleValue() : null;

        List<BusinessEntity> businesses = locationRepository.findBusinessesNearCustomer(customerId, radioKm);
        return businesses.stream()
                .map(business -> buildBusinessDTOWithDistance(business, customerLat, customerLon))
                .collect(Collectors.toList());
    }

    public Double calculateDistance(Double lat1, Double lon1, Double lat2, Double lon2) {
        final int R = 6371; // Kilómetros
        double latDistance = Math.toRadians(lat2 - lat1);
        double lonDistance = Math.toRadians(lon2 - lon1);
        double a = Math.sin(latDistance / 2) * Math.sin(latDistance / 2)
                + Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2))
                * Math.sin(lonDistance / 2) * Math.sin(lonDistance / 2);
        double c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return R * c;
    }

    private BusinessDTO buildBusinessDTOWithDistance(BusinessEntity business, Double latitude, Double longitude) {
        BusinessDTO dto = businessMapper.toDTO(business);
        LocationEntity loc = business.getLocation();
        if (loc != null && loc.getLatitude() != null && loc.getLongitude() != null && latitude != null && longitude != null) {
            dto.setDistanceKm(calculateDistance(
                    latitude,
                    longitude,
                    loc.getLatitude().doubleValue(),
                    loc.getLongitude().doubleValue()
            ));
        }
        return dto;
    }
}

