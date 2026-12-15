package com.ecomms.app.business.model;

import com.ecomms.app.location.dto.LocationMapper;
import com.ecomms.app.location.model.LocationEntity;
import com.ecomms.app.business.dto.BusinessDTO;
import com.ecomms.app.business.dto.PendingBusinessDTO;
import com.ecomms.app.business.dto.SimpleBusinessDTO;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.format.DateTimeFormatter;
import java.util.Locale;

@Component
public class BusinessMapper {

    private final LocationMapper locationMapper;

    public BusinessMapper(LocationMapper locationMapper) {
        this.locationMapper = locationMapper;
    }

    public BusinessDTO toDTO(BusinessEntity entity) {
        if (entity == null) {
            return null;
        }

        BusinessDTO dto = new BusinessDTO();
        dto.setBusinessId(entity.getBusinessId());
        dto.setUserId(entity.getUser() != null ? (long) entity.getUser().getUser_id() : null);
        dto.setName(entity.getName());
        dto.setType(entity.getType());
        dto.setImageUrl(entity.getImageUrl());
        dto.setRating(entity.getRating());
        dto.setTotalRatings(entity.getTotalRatings());
        dto.setPriceLevel(entity.getPriceLevel());
        dto.setOpeningHours(entity.getOpeningHours());
        dto.setPhone(entity.getPhone());
        dto.setWebsite(entity.getWebsite());
        dto.setEmail(entity.getEmail());
        dto.setSource(entity.getSource());
        dto.setActive(entity.getActive());
        dto.setVerified(entity.getVerified());
        dto.setDeliveryRadiusKm(entity.getDeliveryRadiusKm());
        dto.setDeliveryExtraCostOutsideRadius(entity.getDeliveryExtraCostOutsideRadius());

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

    public BusinessEntity toEntity(BusinessDTO dto) {
        if (dto == null) {
            return null;
        }

        BusinessEntity entity = new BusinessEntity();
        entity.setBusinessId(dto.getBusinessId());
        entity.setName(dto.getName());
        entity.setType(dto.getType());
        entity.setImageUrl(dto.getImageUrl());
        entity.setRating(dto.getRating());
        entity.setTotalRatings(dto.getTotalRatings());
        entity.setPriceLevel(dto.getPriceLevel());
        entity.setOpeningHours(dto.getOpeningHours());
        entity.setPhone(dto.getPhone());
        entity.setWebsite(dto.getWebsite());
        entity.setEmail(dto.getEmail());
        entity.setSource(dto.getSource());
        entity.setDeliveryRadiusKm(dto.getDeliveryRadiusKm());
        entity.setDeliveryExtraCostOutsideRadius(dto.getDeliveryExtraCostOutsideRadius());

        LocationEntity location = buildLocationFromDTO(dto);
        entity.setLocation(location);

        return entity;
    }

    private LocationEntity buildLocationFromDTO(BusinessDTO dto) {
        // si hay LocationDTO, usarlo directamente
        if (dto.getLocation() != null) {
            return locationMapper.toEntity(dto.getLocation());
        }
        
        // si no hay LocationDTO pero hay campos, create entity desde ellos
        if (dto.getLatitude() != null || dto.getLongitude() != null || dto.getAddress() != null 
                || dto.getCity() != null || dto.getPostalCode() != null || dto.getCountry() != null) {
            LocationEntity location = new LocationEntity();
            if (dto.getLatitude() != null) location.setLatitude(dto.getLatitude());
            if (dto.getLongitude() != null) location.setLongitude(dto.getLongitude());
            if (dto.getAddress() != null) location.setFullAddress(dto.getAddress());
            if (dto.getCity() != null) location.setCity(dto.getCity());
            if (dto.getPostalCode() != null) location.setPostalCode(dto.getPostalCode());
            if (dto.getCountry() != null) location.setCountry(dto.getCountry());
            return location;
        }
        
        return null;
    }

    public SimpleBusinessDTO toSimpleDTO(BusinessEntity business, long activeProducts, long totalOrders, BigDecimal baseCommission) {
        String city = business.getLocation() != null ? business.getLocation().getCity() : null;

        return SimpleBusinessDTO.builder()
                .businessId(business.getBusinessId())
                .name(business.getName())
                .city(city)
                .active(business.getActive())
                .verified(business.getVerified())
                .rating(business.getRating())
                .totalRatings(business.getTotalRatings())
                .totalOrders(totalOrders)
                .activeProducts(activeProducts)
                .commissionPercent(business.getCommissionPercent())
                .baseCommissionPercent(baseCommission)
                .build();
    }

    public PendingBusinessDTO toPendingDTO(BusinessEntity business) {
        String city = business.getLocation() != null ? business.getLocation().getCity() : null;
        String address = business.getLocation() != null ? business.getLocation().getFullAddress() : null;
        String date = business.getCreatedAt() != null
                ? business.getCreatedAt().format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm", Locale.ROOT))
                : null;

        Double commission = business.getCommissionPercent() != null
                ? business.getCommissionPercent().doubleValue()
                : null;

        return PendingBusinessDTO.builder()
                .businessId(business.getBusinessId())
                .name(business.getName())
                .type(business.getType() != null ? business.getType().name() : null)
                .city(city)
                .address(address)
                .email(business.getEmail())
                .phone(business.getPhone())
                .registrationDate(date)
                .commissionPercent(commission)
                .build();
    }
}

