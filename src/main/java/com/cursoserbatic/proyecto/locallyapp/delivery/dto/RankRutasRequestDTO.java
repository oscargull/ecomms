package com.cursoserbatic.proyecto.locallyapp.delivery.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.Map;

// DTO para request de ranking de rutas al router API
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@JsonInclude(JsonInclude.Include.NON_NULL)
public class RankRutasRequestDTO {
    @JsonProperty("route_alternatives")
    private List<Map<String, Object>> routeAlternatives; // cada alternativa es un Map con "waypoints" y "name"
    
    @JsonProperty("top_k")
    private Integer topK; // número de rutas top a retornar (default: 3)
}

