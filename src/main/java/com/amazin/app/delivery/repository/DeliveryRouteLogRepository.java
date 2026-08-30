package com.amazin.app.delivery.repository;

import com.amazin.app.delivery.model.DeliveryRouteLogEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

// repository para logs de routes de delivery (historial y querys)
// las deliveries activas se gestionan en Redis, este repository es solo para persistencia histórica
public interface DeliveryRouteLogRepository extends JpaRepository<DeliveryRouteLogEntity, Long> {

    // gets la última route calculada para una purchase
    Optional<DeliveryRouteLogEntity> findTopByPurchaseIdOrderByCreatedAtDesc(Long purchaseId);

    // busca una route por su routeId
    Optional<DeliveryRouteLogEntity> findByRouteId(UUID routeId);
}

