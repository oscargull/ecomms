package com.cursoserbatic.proyecto.locallyapp.producto.model;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;

@Component
@Getter @Setter
@NoArgsConstructor
public class ProductoDTO {
    @JsonProperty("producto_id")
    private Long productoId;
    
    // OpenFoodFacts API fields
    private String codigo; // code (barcode) - primary identifier from OpenFoodFacts
    private String titulo; // product_name
    private BigDecimal precio; // price (may need to be calculated or default)
    private String descripcion; // ingredients_text or generic_description
    private String categoria; // categories (first category or comma-separated)
    private String urlImagen; // image_url or image_small_url
    private String marca; // brands (comma-separated)
    private double[] embedding; // Vector of doubles (1536 dimensions) - nullable
    /*private String cantidad; // quantity
    private String nutriScore; // nutriscore_grade (A, B, C, D, E)
    private String ecoscore; // ecoscore_grade (A, B, C, D, E)
    
    // Nutritional information
    private BigDecimal energiaKcal; // nutriments.energy-kcal_100g
    private BigDecimal grasas; // nutriments.fat_100g
    private BigDecimal carbohidratos; // nutriments.carbohydrates_100g
    private BigDecimal proteinas; // nutriments.proteins_100g*/
}
