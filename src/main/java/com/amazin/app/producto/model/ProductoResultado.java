package com.amazin.app.product.model;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;

/**
 * Result de search semántica de products.
 * Contiene el product y su similarity con la query.
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ProductResult {
    private Long productId;
    private String title;
    private String description;
    private String category;
    private BigDecimal price;
    private String imageUrl;
    private String brand;
    private String code;
    private Double similarity; // threshold de similarity (0.0 - 1.0)
}


