package com.amazin.app.delivery.dto;

import com.fasterxml.jackson.annotation.JsonAlias;
import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

/**
 * DTO para response de ranking de routes
 * Usa @JsonAlias para leer snake_case del service Python
 * pero serializa en camelCase para el frontend
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@JsonInclude(JsonInclude.Include.NON_NULL)
public class RankRoutesResponseDTO {
    @JsonAlias("ranked_routes")  // Permite leer snake_case del service Python
    private List<RankedRouteDTO> rankedRoutes;  // Serializa como camelCase al frontend
    
    @JsonAlias("total_alternatives")  // Permite leer snake_case del service Python
    private int totalAlternatives;  // Serializa como camelCase al frontend
    
    private String timestamp;
}

