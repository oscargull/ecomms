package com.ecomms.app.transaction.order.model;

import org.springframework.stereotype.Component;

@Component
public class OrderMapper {

    public OrderDTO toDTO(OrderEntity entity) {
        if (entity == null) {
            return null;
        }

        OrderDTO dto = new OrderDTO();
        dto.setOrderId(entity.getOrderId());
        dto.setBusinessId(entity.getBusiness() != null ? entity.getBusiness().getBusinessId() : null);
        dto.setSupplierId(entity.getSupplier() != null ? entity.getSupplier().getSupplierId() : null);
        dto.setStatus(entity.getStatus());
        dto.setOrderDate(entity.getOrderDate());
        dto.setExpectedDeliveryDate(entity.getExpectedDeliveryDate());
        dto.setActualDeliveryDate(entity.getActualDeliveryDate());
        dto.setDescription(entity.getDescription());
        dto.setTotalPrice(entity.getTotalPrice());
        dto.setEstimatedDeliveryTime(entity.getEstimatedDeliveryTime());
        dto.setActualDeliveryTime(entity.getActualDeliveryTime());
        dto.setDeliveryStatus(entity.getDeliveryStatus());

        return dto;
    }

    public OrderEntity toEntity(OrderDTO dto) {
        if (dto == null) {
            return null;
        }

        OrderEntity entity = new OrderEntity();
        entity.setOrderId(dto.getOrderId());
        entity.setStatus(dto.getStatus());
        entity.setOrderDate(dto.getOrderDate());
        entity.setExpectedDeliveryDate(dto.getExpectedDeliveryDate());
        entity.setActualDeliveryDate(dto.getActualDeliveryDate());
        entity.setDescription(dto.getDescription());
        entity.setTotalPrice(dto.getTotalPrice());

        return entity;
    }
}

