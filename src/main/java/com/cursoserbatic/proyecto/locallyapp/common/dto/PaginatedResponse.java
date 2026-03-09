package com.cursoserbatic.proyecto.locallyapp.common.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

/**
 * DTO genérico para respuestas paginadas.
 * Contiene los datos de la página actual junto con metadatos de paginación.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PaginatedResponse<T> {
    /**
     * Lista de elementos de la página actual
     */
    private List<T> data;
    
    /**
     * Número total de elementos en todas las páginas
     */
    private long totalItems;
    
    /**
     * Número de página actual (basado en 1)
     */
    private int currentPage;
    
    /**
     * Número de elementos por página
     */
    private int itemsPerPage;
    
    /**
     * Número total de páginas
     */
    private int totalPages;
}

