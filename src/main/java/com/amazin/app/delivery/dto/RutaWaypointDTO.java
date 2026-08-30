package com.amazin.app.delivery.dto;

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
public class RouteWaypointDTO {
    private int sequence;
    private String type;
    private Long businessId;
    private Long customerId;
    private double lat;
    private double lon;
    private Integer itemsCount;
    private double cumulativeDistanceMeters;
    private double cumulativeDurationSeconds;
}

