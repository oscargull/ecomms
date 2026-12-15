package com.ecomms.app.product.model;

import com.ecomms.app.product.util.PgVectorConverter;
import jakarta.persistence.Column;
import jakarta.persistence.Convert;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.math.BigDecimal;
import java.time.LocalDateTime;

// Product Entity - Migrated to OpenFoodFacts API structure
@Entity
@Table(name = "products")
@Getter
@Setter
@NoArgsConstructor
public class ProductEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "product_id")
    private Long productId;

    // OpenFoodFacts API fields
    @Column(name = "title", nullable = false, length = 500)
    private String title; // product_name
    
    @Column(name = "price", nullable = false, precision = 10, scale = 2)
    private BigDecimal price; // price (may need to be calculated or default)
    
    @Column(name = "description", columnDefinition = "TEXT")
    private String description; // ingredients_text or generic_description
    
    @Column(name = "category", length = 255)
    @Convert(converter = ProductCategoryConverter.class)
    private ProductCategory category;
    
    @Column(name = "image_url", length = 500)
    private String imageUrl; // image_url or image_small_url
    
    @Column(name = "brand", length = 255)
    private String brand; // brands (comma-separated)

    @Column(name = "base_price", precision = 10, scale = 2)
    private BigDecimal basePrice;

    @Column(name = "quantity_value", precision = 10, scale = 3)
    private BigDecimal quantityValue;

    @Column(name = "quantity_unit", length = 10)
    private String quantityUnit;
    
    @Column(name = "code", length = 50, unique = true)
    private String code; // code (barcode) - primary identifier from OpenFoodFacts
    
    @Column(name = "embedding", columnDefinition = "vector(1536)")
    @JdbcTypeCode(SqlTypes.OTHER) // Forzamos el binding como type genérico para evitar errores 07006
    @Convert(converter = PgVectorConverter.class)
    private double[] embedding; // Stored as pgvector in DB
    
    @Column(name = "source", length = 20)
    private String source = "OPENFOODFACTS";
    
    @Column(name = "active")
    private Boolean active = true;
    
    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;
    
    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    // Constructor for OpenFoodFacts API data
    public ProductEntity(String title, BigDecimal price, String description, ProductCategory category, String imageUrl, String code) {
        this.title = title;
        this.price = price;
        this.description = description;
        this.category = category;
        this.imageUrl = imageUrl;
        this.code = code;
    }

}
