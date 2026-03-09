package com.cursoserbatic.proyecto.locallyapp.delivery.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@JsonInclude(JsonInclude.Include.NON_NULL)
public class RutaWaypointDTO {
    private int sequence;
    private String type;
    private Long negocioId;
    private Long clienteId;
    private double lat;
    private double lon;
    private Integer itemsCount;
    private double cumulativeDistanceMeters;
    private double cumulativeDurationSeconds;
}

