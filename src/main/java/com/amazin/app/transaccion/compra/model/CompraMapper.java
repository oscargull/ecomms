package com.amazin.app.transaction.purchase.model;

import org.springframework.stereotype.Component;

@Component
public class PurchaseMapper {

    public PurchaseDTO toDTO(PurchaseEntity entity) {
        if (entity == null) {
            return null;
        }

        PurchaseDTO dto = new PurchaseDTO();
        dto.setPurchaseId(entity.getPurchaseId());
        dto.setCustomerId(entity.getCustomer() != null ? entity.getCustomer().getCustomerId() : null);
        dto.setStatus(entity.getStatus());
        dto.setPurchaseDate(entity.getPurchaseDate());
        dto.setExpectedDeliveryDate(entity.getExpectedDeliveryDate());
        dto.setActualDeliveryDate(entity.getActualDeliveryDate());
        dto.setTotalPrice(entity.getTotalPrice());
        dto.setDescription(entity.getDescription());
        dto.setDeliveryAddress(entity.getDeliveryAddress());

        return dto;
    }

    public PurchaseEntity toEntity(PurchaseDTO dto) {
        if (dto == null) {
            return null;
        }

        PurchaseEntity entity = new PurchaseEntity();
        entity.setPurchaseId(dto.getPurchaseId());
        entity.setStatus(dto.getStatus());
        entity.setPurchaseDate(dto.getPurchaseDate());
        entity.setExpectedDeliveryDate(dto.getExpectedDeliveryDate());
        entity.setActualDeliveryDate(dto.getActualDeliveryDate());
        entity.setTotalPrice(dto.getTotalPrice());
        entity.setDescription(dto.getDescription());
        entity.setDeliveryAddress(dto.getDeliveryAddress());

        return entity;
    }
}

