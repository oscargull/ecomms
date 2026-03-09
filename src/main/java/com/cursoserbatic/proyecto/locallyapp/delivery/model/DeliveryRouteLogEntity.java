package com.cursoserbatic.proyecto.locallyapp.delivery.model;

import jakarta.persistence.Column;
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

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "delivery_route_logs")
@Getter
@Setter
@NoArgsConstructor
public class DeliveryRouteLogEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private UUID routeId;

    @Column(nullable = false)
    private Long compraId;

    private Long clienteId;

    private Integer numberOfStores;

    private Double totalDistanceMeters;

    private Double totalDurationSeconds;

    private Double simulatedDurationSeconds;

    private Double osrmDurationSeconds;

    @Column(columnDefinition = "TEXT")
    private String routePayloadJson;

    @Column(columnDefinition = "TEXT")
    private String featuresJson;

    @Column(columnDefinition = "TEXT")
    private String deviationsJson;

    private Double actualDurationSeconds;

    private Double actualDistanceMeters;

    private LocalDateTime simulationStartedAt;

    private LocalDateTime simulationFinishedAt;

    @CreationTimestamp
    @Column(updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    private LocalDateTime updatedAt;
}

