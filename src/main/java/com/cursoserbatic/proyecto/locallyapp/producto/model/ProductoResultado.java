package com.cursoserbatic.proyecto.locallyapp.producto.model;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;

/**
 * Resultado de búsqueda semántica de productos.
 * Contiene el producto y su similitud con la consulta.
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ProductoResultado {
    private Long productoId;
    private String titulo;
    private String descripcion;
    private String categoria;
    private BigDecimal precio;
    private String urlImagen;
    private String marca;
    private String codigo;
    private Double similitud; // umbral de similitud (0.0 - 1.0)
}


