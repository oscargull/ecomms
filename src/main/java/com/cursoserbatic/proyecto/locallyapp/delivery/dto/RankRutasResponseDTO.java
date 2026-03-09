package com.cursoserbatic.proyecto.locallyapp.delivery.dto;

import com.fasterxml.jackson.annotation.JsonAlias;
import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

/**
 * DTO para response de ranking de rutas
 * Usa @JsonAlias para leer snake_case del servicio Python
 * pero serializa en camelCase para el frontend
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@JsonInclude(JsonInclude.Include.NON_NULL)
public class RankRutasResponseDTO {
    @JsonAlias("ranked_routes")  // Permite leer snake_case del servicio Python
    private List<RankedRutaDTO> rankedRutas;  // Serializa como camelCase al frontend
    
    @JsonAlias("total_alternatives")  // Permite leer snake_case del servicio Python
    private int totalAlternatives;  // Serializa como camelCase al frontend
    
    private String timestamp;
}

