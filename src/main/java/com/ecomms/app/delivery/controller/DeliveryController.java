package com.ecomms.app.delivery.controller;

import com.ecomms.app.common.security.BusinessOwnershipGuard;
import com.ecomms.app.delivery.dto.RouteDTO;
import com.ecomms.app.delivery.dto.DeliveryDTO;
import com.ecomms.app.delivery.dto.RankRoutesResponseDTO;
import com.ecomms.app.delivery.service.DeliveryRedisService;
import com.ecomms.app.delivery.service.DeliveryVisibility;
import com.ecomms.app.delivery.service.RoutesService;
import com.ecomms.app.transaction.purchase.repository.PurchaseRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController("deliveryRouteController")
@RequestMapping("/api/delivery")
@CrossOrigin(origins = {"http://localhost:5173", "http://127.0.0.1:5173"}, allowCredentials = "true")
@RequiredArgsConstructor
@Slf4j
public class DeliveryController {

    private final RoutesService routesService;
    private final DeliveryRedisService deliveryRedisService;
    private final PurchaseRepository purchaseRepository;
    private final DeliveryVisibility deliveryVisibility;
    private final BusinessOwnershipGuard ownershipGuard;

    @PostMapping("/purchases/{purchaseId}/plan")
    public ResponseEntity<RouteDTO> planRoute(@PathVariable Long purchaseId) {
        ownershipGuard.requirePurchaseParticipant(purchaseId);
        RouteDTO route = routesService.calculateOptimalRoute(purchaseId);
        return ResponseEntity.ok(route);
    }

    @GetMapping("/purchases/{purchaseId}/route")
    public ResponseEntity<RouteDTO> getLatestRoute(@PathVariable Long purchaseId) {
        ownershipGuard.requirePurchaseParticipant(purchaseId);
        return routesService.getLatestRoute(purchaseId)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/purchases/{purchaseId}/simulate")
    public ResponseEntity<RouteDTO> planAndSimulate(@PathVariable Long purchaseId) {
        ownershipGuard.requirePurchaseParticipant(purchaseId);
        RouteDTO route = routesService.calculateOptimalRoute(purchaseId);
        log.info("Route calculada para purchase {}", purchaseId);
        return ResponseEntity.accepted().body(route);
    }

    // ========== Endpoints Redis ==========

    @GetMapping("/redis/active")
    public ResponseEntity<List<DeliveryDTO>> getActiveDeliveriesRedis(Authentication auth) {
        return ResponseEntity.ok(deliveryVisibility.visibleTo(auth, deliveryRedisService.getActiveDeliveries()));
    }

    @PostMapping("/redis/start")
    public ResponseEntity<Void> startDelivery(@RequestBody DeliveryDTO request) {
        deliveryRedisService.startDelivery(request);
        return ResponseEntity.ok().build();
    }

    /**
     * Inicia una delivery calculando la route automáticamente desde purchaseId
     */
    @PostMapping("/redis/start-from-purchase/{purchaseId}")
    public ResponseEntity<DeliveryDTO> startDeliveryFromPurchase(
            @PathVariable Long purchaseId,
            @RequestParam(required = false) String driverId,
            @RequestParam(required = false) String deliveryId) {
        // Calculate la route
        RouteDTO route = routesService.calculateOptimalRoute(purchaseId);
        
        // Create DeliveryDTO con la route
        DeliveryDTO status = DeliveryDTO.builder()
                .deliveryId(deliveryId != null ? deliveryId : route.getRouteId().toString())
                .driverId(driverId)
                .purchaseId(purchaseId)
                .customerId(route.getCustomerId())
                .route(route)
                .build();
        
        deliveryRedisService.startDelivery(status);
        return ResponseEntity.ok(status);
    }

    @PutMapping("/redis/{deliveryId}/status")
    public ResponseEntity<Void> updateStatus(
            @PathVariable String deliveryId,
            @RequestParam String status) {
        deliveryRedisService.updateDeliveryStatus(deliveryId, status);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/redis/{deliveryId}/complete")
    public ResponseEntity<Void> completeDelivery(@PathVariable String deliveryId) {
        deliveryRedisService.completeDelivery(deliveryId);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/redis/{deliveryId}")
    public ResponseEntity<DeliveryDTO> getDelivery(@PathVariable String deliveryId, Authentication auth) {
        DeliveryDTO delivery = deliveryRedisService.getDelivery(deliveryId);
        return delivery != null && !deliveryVisibility.visibleTo(auth, List.of(delivery)).isEmpty()
            ? ResponseEntity.ok(delivery) 
            : ResponseEntity.notFound().build();
    }

    /**
     * Obtiene routes rankeadas por eficiencia para una purchase.
     * Genera múltiples alternativas de route y las rankea usando el model de ML.
     */
    @GetMapping("/purchases/{purchaseId}/ranked-routes")
    public ResponseEntity<RankRoutesResponseDTO> getRankedRoutes(
            @PathVariable Long purchaseId,
            @RequestParam(required = false, defaultValue = "3") Integer topK) {
        ownershipGuard.requirePurchaseParticipant(purchaseId);
        log.info("Obteniendo routes rankeadas para purchase {}", purchaseId);
        RankRoutesResponseDTO rankedRoutes = routesService.getRankedRoutes(purchaseId, topK);
        return ResponseEntity.ok(rankedRoutes);
    }

    /**
     * Endpoint dedicado para AgentAuto que crea una delivery directamente
     * sin pasar por las validaciones de startDeliverySiPurchaseLista.
     * 
     * Este endpoint:
     * 1. Calcula la route (persiste automáticamente en DB)
     * 2. Crea la delivery en Redis
     * 3. Inicia la simulación
     * 
     * Bypassa all las validaciones de items approved y status de purchase.
     */
    @PostMapping("/agentauto/purchases/{purchaseId}/create-delivery")
    public ResponseEntity<?> createDeliveryForAutomaticAgent(@PathVariable Long purchaseId) {
        log.info("🤖 [AgentAuto] Creando delivery directamente para purchase {} (bypassing validaciones)", purchaseId);
        
        try {
            // Verify que la purchase existe
            if (!purchaseRepository.existsById(purchaseId)) {
                log.warn("🤖 [AgentAuto] Purchase {} no encontrada", purchaseId);
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("error", "Purchase no encontrada: " + purchaseId));
            }
            
            // Verify si ya existe una delivery para esta purchase
            DeliveryDTO existingDelivery = deliveryRedisService.findDeliveryByPurchaseId(purchaseId);
            if (existingDelivery != null) {
                log.info("🤖 [AgentAuto] Delivery already exists para purchase {} - deliveryId: {}", 
                        purchaseId, existingDelivery.getDeliveryId());
                Map<String, Object> response = new HashMap<>();
                response.put("message", "Delivery already exists");
                response.put("deliveryId", existingDelivery.getDeliveryId());
                response.put("purchaseId", purchaseId);
                return ResponseEntity.ok(response);
            }
            
            // 1. Calculate route (esto persiste automáticamente en DB via persistRouteLog)
            log.info("🤖 [AgentAuto] Calculando route para purchase {}", purchaseId);
            RouteDTO route = routesService.calculateOptimalRoute(purchaseId);
            String routeIdStr = route.getRouteId() != null ? route.getRouteId().toString() : null;
            log.info("🤖 [AgentAuto] ✓ Route calculada y persistida en DB - routeId: {}, purchaseId: {}", routeIdStr, purchaseId);
            
            // Get customerId de la purchase
            Long customerId = purchaseRepository.findById(purchaseId)
                .map(purchase -> purchase.getCustomer() != null ? purchase.getCustomer().getCustomerId() : null)
                .orElse(null);
            
            // 2. Create delivery en Redis
            String deliveryId = routeIdStr != null ? routeIdStr : "delivery-" + purchaseId;
            DeliveryDTO deliveryStatus = DeliveryDTO.builder()
                    .deliveryId(deliveryId)
                    .driverId(null)
                    .purchaseId(purchaseId)
                    .customerId(customerId)
                    .route(route)
                    .build();
            
            log.info("🤖 [AgentAuto] Creando delivery en Redis - deliveryId: {}, purchaseId: {}, customerId: {}", 
                    deliveryId, purchaseId, customerId);
            deliveryRedisService.startDelivery(deliveryStatus);
            log.info("🤖 [AgentAuto] ✓ Delivery created en Redis - deliveryId: {}", deliveryId);
            
            
            // Response exitosa
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Delivery created successfully");
            response.put("deliveryId", deliveryId);
            response.put("purchaseId", purchaseId);
            response.put("customerId", customerId);
            response.put("routeId", routeIdStr);
            
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            log.error("🤖 [AgentAuto] ✗ Failed to create delivery para purchase {}: {}", purchaseId, e.getMessage(), e);
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("success", false);
            errorResponse.put("error", "Failed to create delivery: " + e.getMessage());
            errorResponse.put("purchaseId", purchaseId);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(errorResponse);
        }
    }
}
