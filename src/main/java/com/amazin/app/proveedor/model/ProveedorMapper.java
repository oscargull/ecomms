package com.amazin.app.supplier.model;

import org.springframework.stereotype.Component;

@Component
public class SupplierMapper {

    public SupplierDTO toDTO(SupplierEntity entity) {
        if (entity == null) {
            return null;
        }

        SupplierDTO dto = new SupplierDTO();
        dto.setSupplierId(entity.getSupplierId());
        dto.setName(entity.getName());
        dto.setType(entity.getType());
        dto.setDistanceToZamora(entity.getDistanceToZamora());
        dto.setAddress(entity.getAddress());
        dto.setCity(entity.getCity());
        dto.setPostalCode(entity.getPostalCode());
        dto.setCountry(entity.getCountry());
        dto.setPhone(entity.getPhone());
        dto.setWebsite(entity.getWebsite());
        dto.setEmail(entity.getEmail());
        dto.setContactName(entity.getContactName());
        dto.setEffectivenessIndex(entity.getEffectivenessIndex());
        dto.setShippingCostMinimum(entity.getShippingCostMinimum());
        dto.setShippingCostBase(entity.getShippingCostBase());
        dto.setOrderMinPrice(entity.getOrderMinPrice());
        dto.setOrderMinQuantity(entity.getOrderMinQuantity());
        dto.setAverageRating(entity.getAverageRating());
        dto.setTotalRatings(entity.getTotalRatings());
        dto.setActive(entity.getActive());

        return dto;
    }

    public SupplierEntity toEntity(SupplierDTO dto) {
        if (dto == null) {
            return null;
        }

        SupplierEntity entity = new SupplierEntity();
        entity.setSupplierId(dto.getSupplierId());
        entity.setName(dto.getName());
        entity.setType(dto.getType());
        entity.setDistanceToZamora(dto.getDistanceToZamora());
        entity.setAddress(dto.getAddress());
        entity.setCity(dto.getCity());
        entity.setPostalCode(dto.getPostalCode());
        entity.setCountry(dto.getCountry());
        entity.setPhone(dto.getPhone());
        entity.setWebsite(dto.getWebsite());
        entity.setEmail(dto.getEmail());
        entity.setContactName(dto.getContactName());
        entity.setEffectivenessIndex(dto.getEffectivenessIndex());
        entity.setShippingCostMinimum(dto.getShippingCostMinimum());
        entity.setShippingCostBase(dto.getShippingCostBase());
        entity.setOrderMinPrice(dto.getOrderMinPrice());
        entity.setOrderMinQuantity(dto.getOrderMinQuantity());
        entity.setAverageRating(dto.getAverageRating());
        entity.setTotalRatings(dto.getTotalRatings());
        entity.setActive(dto.getActive());

        return entity;
    }

    // actualiza una entity existing con los valores de otra entity
    public void updateEntity(SupplierEntity entityExisting, SupplierEntity entityActualizada) {
        if (entityExisting == null || entityActualizada == null) {
            return;
        }
        entityExisting.setName(entityActualizada.getName());
        entityExisting.setType(entityActualizada.getType());
        entityExisting.setDistanceToZamora(entityActualizada.getDistanceToZamora());
        entityExisting.setAddress(entityActualizada.getAddress());
        entityExisting.setCity(entityActualizada.getCity());
        entityExisting.setPostalCode(entityActualizada.getPostalCode());
        entityExisting.setCountry(entityActualizada.getCountry());
        entityExisting.setPhone(entityActualizada.getPhone());
        entityExisting.setWebsite(entityActualizada.getWebsite());
        entityExisting.setEmail(entityActualizada.getEmail());
        entityExisting.setContactName(entityActualizada.getContactName());
        entityExisting.setEffectivenessIndex(entityActualizada.getEffectivenessIndex());
        entityExisting.setShippingCostMinimum(entityActualizada.getShippingCostMinimum());
        entityExisting.setShippingCostBase(entityActualizada.getShippingCostBase());
        entityExisting.setOrderMinPrice(entityActualizada.getOrderMinPrice());
        entityExisting.setOrderMinQuantity(entityActualizada.getOrderMinQuantity());
        entityExisting.setAverageRating(entityActualizada.getAverageRating());
        entityExisting.setTotalRatings(entityActualizada.getTotalRatings());
        entityExisting.setActive(entityActualizada.getActive());
    }
}

