package com.ecomms.app.product.model;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;

/**
 * DTO for embedding generation request.
 * Matches the ProductRequest structure from the Python microservice.
 * Excludes nutritional values and metadata fields.
 */
@Component
@Getter @Setter
@NoArgsConstructor
public class ProductEmbeddingDTO {
    private String title;
    private String description;
    private String category;
    private String brand;
    private BigDecimal price;
}

