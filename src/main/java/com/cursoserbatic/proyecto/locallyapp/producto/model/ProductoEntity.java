package com.cursoserbatic.proyecto.locallyapp.producto.model;

import com.cursoserbatic.proyecto.locallyapp.producto.util.PgVectorConverter;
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
@Table(name = "productos")
@Getter
@Setter
@NoArgsConstructor
public class ProductoEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "producto_id")
    private Long productoId;

    // OpenFoodFacts API fields
    @Column(name = "titulo", nullable = false, length = 500)
    private String titulo; // product_name
    
    @Column(name = "precio", nullable = false, precision = 10, scale = 2)
    private BigDecimal precio; // price (may need to be calculated or default)
    
    @Column(name = "descripcion", columnDefinition = "TEXT")
    private String descripcion; // ingredients_text or generic_description
    
    @Column(name = "categoria", length = 255)
    private String categoria; // categories (first category or comma-separated)
    
    @Column(name = "url_imagen", length = 500)
    private String urlImagen; // image_url or image_small_url
    
    @Column(name = "marca", length = 255)
    private String marca; // brands (comma-separated)
    
    @Column(name = "codigo", length = 50, unique = true)
    private String codigo; // code (barcode) - primary identifier from OpenFoodFacts
    
    @Column(name = "embedding", columnDefinition = "vector(1536)")
    @JdbcTypeCode(SqlTypes.OTHER) // Forzamos el binding como tipo genérico para evitar errores 07006
    @Convert(converter = PgVectorConverter.class)
    private double[] embedding; // Stored as pgvector in DB
    
    @Column(name = "fuente", length = 20)
    private String fuente = "OPENFOODFACTS";
    
    @Column(name = "activo")
    private Boolean activo = true;
    
    @CreationTimestamp
    @Column(name = "fecha_creacion", updatable = false)
    private LocalDateTime fechaCreacion;
    
    @UpdateTimestamp
    @Column(name = "ultima_actualizacion")
    private LocalDateTime ultimaActualizacion;

    // Constructor for OpenFoodFacts API data
    public ProductoEntity(String titulo, BigDecimal precio, String descripcion, String categoria, String urlImagen, String codigo) {
        this.titulo = titulo;
        this.precio = precio;
        this.descripcion = descripcion;
        this.categoria = categoria;
        this.urlImagen = urlImagen;
        this.codigo = codigo;
    }

}
