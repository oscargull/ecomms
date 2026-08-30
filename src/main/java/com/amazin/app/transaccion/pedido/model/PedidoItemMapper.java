package com.amazin.app.transaction.order.model;

import org.springframework.stereotype.Component;

@Component
public class OrderItemMapper {

    public OrderItemDTO toDTO(OrderItemEntity entity) {
        if (entity == null) {
            return null;
        }

        OrderItemDTO dto = new OrderItemDTO();
        dto.setOrderItemId(entity.getOrderItemId());
        dto.setOrderId(entity.getOrder() != null ? entity.getOrder().getOrderId() : null);
        dto.setProductId(entity.getProduct() != null ? entity.getProduct().getProductId() : null);
        dto.setQuantity(entity.getQuantity());
        dto.setUnitPrice(entity.getUnitPrice());
        dto.setSubtotal(entity.getSubtotal());

        return dto;
    }

    public OrderItemEntity toEntity(OrderItemDTO dto) {
        if (dto == null) {
            return null;
        }

        OrderItemEntity entity = new OrderItemEntity();
        entity.setOrderItemId(dto.getOrderItemId());
        entity.setQuantity(dto.getQuantity());
        entity.setUnitPrice(dto.getUnitPrice());
        entity.setSubtotal(dto.getSubtotal());

        return entity;
    }
}

