package com.ecomms.app.product.model;

import com.ecomms.app.business.model.BusinessInventoryEntity;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.Map;

@Component
public class ProductMapper {

    public ProductDTO toDTO(ProductEntity entity) {
        if (entity == null) {
            return null;
        }

        ProductDTO dto = new ProductDTO();
        dto.setProductId(entity.getProductId());
        dto.setTitle(entity.getTitle());
        dto.setPrice(entity.getPrice());
        dto.setDescription(entity.getDescription());
        dto.setCategory(entity.getCategory() == null ? null : entity.getCategory().key());
        dto.setImageUrl(entity.getImageUrl());
        dto.setCode(entity.getCode());
        dto.setBrand(entity.getBrand());
        dto.setBasePrice(entity.getBasePrice());
        dto.setQuantityValue(entity.getQuantityValue());
        dto.setQuantityUnit(entity.getQuantityUnit());
        dto.setEmbedding(entity.getEmbedding());

        return dto;
    }

    public ProductEntity toEntity(ProductDTO dto) {
        if (dto == null) {
            return null;
        }

        ProductEntity entity = new ProductEntity();
        entity.setProductId(dto.getProductId());
        entity.setTitle(dto.getTitle());
        entity.setPrice(dto.getPrice());
        entity.setDescription(dto.getDescription());
        entity.setCategory(ProductCategory.fromKey(dto.getCategory()));
        entity.setImageUrl(dto.getImageUrl());
        entity.setCode(dto.getCode());
        entity.setBrand(dto.getBrand());
        entity.setBasePrice(dto.getBasePrice());
        entity.setQuantityValue(dto.getQuantityValue());
        entity.setQuantityUnit(dto.getQuantityUnit());
        entity.setEmbedding(dto.getEmbedding());

        return entity;
    }

    // convierte ProductEntity a ProductEmbeddingDTO
    public ProductEmbeddingDTO toEmbeddingDTO(ProductEntity productEntity) {
        ProductEmbeddingDTO embeddingDTO = new ProductEmbeddingDTO();
        embeddingDTO.setTitle(productEntity.getTitle());
        embeddingDTO.setDescription(productEntity.getDescription());
        embeddingDTO.setCategory(productEntity.getCategory() == null ? null : productEntity.getCategory().key());
        embeddingDTO.setBrand(productEntity.getBrand());
        embeddingDTO.setPrice(productEntity.getPrice());
        return embeddingDTO;
    }

    // mapea BusinessInventoryEntity a Map con datos de disponibilidad
    public Map<String, Object> toDisponibilidadData(BusinessInventoryEntity inventory) {
        var business = inventory.getBusiness();
        Map<String, Object> data = new HashMap<>();
        data.put("businessId", business.getBusinessId());
        data.put("businessName", business.getName());
        if (business.getLocation() != null) {
            data.put("address", business.getLocation().getFullAddress());
            data.put("city", business.getLocation().getCity());
            data.put("latitude", business.getLocation().getLatitude());
            data.put("longitude", business.getLocation().getLongitude());
        } else {
            data.put("address", null);
            data.put("city", null);
            data.put("latitude", null);
            data.put("longitude", null);
        }
        data.put("phone", business.getPhone());
        data.put("website", business.getWebsite());
        data.put("imageUrl", business.getImageUrl());
        data.put("quantity", inventory.getQuantity());
        data.put("minQuantity", inventory.getMinQuantity());
        data.put("salePrice", inventory.getSalePrice());
        data.put("rating", business.getRating());
        data.put("priceLevel", business.getPriceLevel() != null ? business.getPriceLevel().name() : null);
        data.put("openingHours", business.getOpeningHours());
        return data;
    }

    // mapea un result de Object[] a ProductResult
    // el orden esperado es: product_id, title, description, category, price,
    // image_url, brand, code, similarity
    public ProductResult toResult(Object[] row) {
        ProductResult result = new ProductResult();
        
        if (row.length > 0 && row[0] != null) {
            result.setProductId(((Number) row[0]).longValue());
        }
        if (row.length > 1 && row[1] != null) {
            result.setTitle(row[1].toString());
        }
        if (row.length > 2 && row[2] != null) {
            result.setDescription(row[2].toString());
        }
        if (row.length > 3 && row[3] != null) {
            result.setCategory(row[3].toString());
        }
        if (row.length > 4 && row[4] != null) {
            result.setPrice(new BigDecimal(row[4].toString()));
        }
        if (row.length > 5 && row[5] != null) {
            result.setImageUrl(row[5].toString());
        }
        if (row.length > 6 && row[6] != null) {
            result.setBrand(row[6].toString());
        }
        if (row.length > 7 && row[7] != null) {
            result.setCode(row[7].toString());
        }
        if (row.length > 8 && row[8] != null) {
            result.setSimilarity(((Number) row[8]).doubleValue());
        }
        
        return result;
    }
}
