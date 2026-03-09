package com.cursoserbatic.proyecto.locallyapp.delivery.dto;

import com.fasterxml.jackson.annotation.JsonAlias;
import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.Map;

/**
 * DTO para rutas rankeadas por eficiencia desde el servicio de router externo
 * Usa @JsonAlias para leer snake_case del servicio Python
 * pero serializa en camelCase para el frontend
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@JsonInclude(JsonInclude.Include.NON_NULL)
public class RankedRutaDTO {
    @JsonAlias("route_index")  // Permite leer snake_case del servicio Python
    private int routeIndex;  // Serializa como camelCase al frontend
    
    @JsonAlias("efficiency_score")  // Permite leer snake_case del servicio Python
    private double efficiencyScore; // Score de eficiencia (0-1), serializa como camelCase
    
    @JsonAlias("efficiency_percentage")  // Permite leer snake_case del servicio Python
    private double efficiencyPercentage; // Porcentaje de eficiencia (0-100), serializa como camelCase
    
    @JsonAlias("duration_minutes")  // Permite leer snake_case del servicio Python
    private double durationMinutes;  // Serializa como camelCase al frontend
    
    @JsonAlias("distance_km")  // Permite leer snake_case del servicio Python
    private double distanceKm;  // Serializa como camelCase al frontend
    
    private List<List<Double>> geometry; // Lista de [lon, lat] para GeoJSON
    
    private List<Map<String, Object>> waypoints; // Lista de waypoints con lat, lon, name
}

