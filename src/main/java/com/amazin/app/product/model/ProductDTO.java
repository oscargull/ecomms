package com.amazin.app.product.model;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.fasterxml.jackson.annotation.JsonIgnore;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;

@Component
@Getter @Setter
@NoArgsConstructor
public class ProductDTO {
    @JsonProperty("product_id")
    private Long productId;
    
    // OpenFoodFacts API fields
    private String code; // code (barcode) - primary identifier from OpenFoodFacts
    private String title; // product_name
    private BigDecimal price; // price (may need to be calculated or default)
    private String description; // ingredients_text or generic_description
    private String category; // categories (first category or comma-separated)
    private String imageUrl; // image_url or image_small_url
    private String brand; // brands (comma-separated)
    @JsonProperty("base_price")
    private BigDecimal basePrice;
    @JsonProperty("quantity_value")
    private BigDecimal quantityValue;
    @JsonProperty("quantity_unit")
    private String quantityUnit;
    @JsonIgnore
    private double[] embedding; // Vector of doubles (1536 dimensions) - nullable
    /*private String quantity; // quantity
    private String nutriScore; // nutriscore_grade (A, B, C, D, E)
    private String ecoscore; // ecoscore_grade (A, B, C, D, E)
    
    // Nutritional information
    private BigDecimal energiaKcal; // nutriments.energy-kcal_100g
    private BigDecimal grasas; // nutriments.fat_100g
    private BigDecimal carbohidratos; // nutriments.carbohydrates_100g
    private BigDecimal proteinas; // nutriments.proteins_100g*/
}
