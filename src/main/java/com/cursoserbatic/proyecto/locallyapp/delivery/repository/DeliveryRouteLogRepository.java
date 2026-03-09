package com.cursoserbatic.proyecto.locallyapp.delivery.repository;

import com.cursoserbatic.proyecto.locallyapp.delivery.model.DeliveryRouteLogEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

// repositorio para logs de rutas de entrega (historial y consultas)
// las entregas activas se gestionan en Redis, este repositorio es solo para persistencia histórica
public interface DeliveryRouteLogRepository extends JpaRepository<DeliveryRouteLogEntity, Long> {

    // obtiene la última ruta calculada para una compra
    Optional<DeliveryRouteLogEntity> findTopByCompraIdOrderByCreatedAtDesc(Long compraId);

    // busca una ruta por su routeId
    Optional<DeliveryRouteLogEntity> findByRouteId(UUID routeId);
}

