package com.cursoserbatic.proyecto.locallyapp.producto.model;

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
public class ProductoEmbeddingDTO {
    private String titulo;
    private String descripcion;
    private String categoria;
    private String marca;
    private BigDecimal precio;
}

