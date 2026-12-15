package com.ecomms.app.transaction.purchase.model;

import org.springframework.stereotype.Component;

@Component
public class PurchaseItemMapper {

    public PurchaseItemDTO toDTO(PurchaseItemEntity entity) {
        if (entity == null) {
            return null;
        }

        PurchaseItemDTO dto = new PurchaseItemDTO();
        dto.setPurchaseItemId(entity.getPurchaseItemId());
        dto.setPurchaseId(entity.getPurchase() != null ? entity.getPurchase().getPurchaseId() : null);
        dto.setProductId(entity.getProduct() != null ? entity.getProduct().getProductId() : null);
        dto.setBusinessId(entity.getBusiness() != null ? entity.getBusiness().getBusinessId() : null);
        dto.setQuantity(entity.getQuantity());
        dto.setUnitPrice(entity.getUnitPrice());
        dto.setSubtotal(entity.getSubtotal());
        dto.setApproved(Boolean.TRUE.equals(entity.getApproved()));
        dto.setPurchaseStatus(entity.getPurchase() != null ? entity.getPurchase().getStatus() : null);
        dto.setDeliveryAddress(entity.getPurchase() != null ? entity.getPurchase().getDeliveryAddress() : null);
        dto.setCustomerId(entity.getPurchase() != null && entity.getPurchase().getCustomer() != null ? entity.getPurchase().getCustomer().getCustomerId() : null);
        dto.setCustomerName(entity.getPurchase() != null && entity.getPurchase().getCustomer() != null ? entity.getPurchase().getCustomer().getName() : null);
        dto.setProductTitle(entity.getProduct() != null ? entity.getProduct().getTitle() : null);

        return dto;
    }

    public PurchaseItemEntity toEntity(PurchaseItemDTO dto) {
        if (dto == null) {
            return null;
        }

        PurchaseItemEntity entity = new PurchaseItemEntity();
        entity.setPurchaseItemId(dto.getPurchaseItemId());
        entity.setQuantity(dto.getQuantity());
        entity.setUnitPrice(dto.getUnitPrice());
        entity.setSubtotal(dto.getSubtotal());
        entity.setApproved(dto.getApproved());

        return entity;
    }
}

