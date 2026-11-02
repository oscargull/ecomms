package com.amazin.app.product.model;

import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

@Converter
public class ProductCategoryConverter implements AttributeConverter<ProductCategory, String> {
    @Override
    public String convertToDatabaseColumn(ProductCategory attribute) {
        return attribute == null ? ProductCategory.OTHER.name() : attribute.name();
    }

    @Override
    public ProductCategory convertToEntityAttribute(String dbData) {
        return ProductCategory.fromKey(dbData);
    }
}
