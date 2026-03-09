package com.cursoserbatic.proyecto.locallyapp.delivery.controller;

import com.cursoserbatic.proyecto.locallyapp.delivery.dto.RutaDTO;
import com.cursoserbatic.proyecto.locallyapp.delivery.dto.DeliveryDTO;
import com.cursoserbatic.proyecto.locallyapp.delivery.dto.RankRutasResponseDTO;
import com.cursoserbatic.proyecto.locallyapp.delivery.service.DeliveryRedisService;
import com.cursoserbatic.proyecto.locallyapp.delivery.service.RutasService;
import com.cursoserbatic.proyecto.locallyapp.transaccion.compra.repository.CompraRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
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

    private final RutasService rutasService;
    private final DeliveryRedisService deliveryRedisService;
    private final CompraRepository compraRepository;

    @PostMapping("/compras/{compraId}/plan")
    public ResponseEntity<RutaDTO> planificarRuta(@PathVariable Long compraId) {
        RutaDTO route = rutasService.calcularRutaOptima(compraId);
        return ResponseEntity.ok(route);
    }

    @GetMapping("/compras/{compraId}/route")
    public ResponseEntity<RutaDTO> obtenerUltimaRuta(@PathVariable Long compraId) {
        return rutasService.obtenerUltimaRuta(compraId)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/compras/{compraId}/simulate")
    public ResponseEntity<RutaDTO> planificarYSimular(@PathVariable Long compraId) {
        RutaDTO route = rutasService.calcularRutaOptima(compraId);
        log.info("Ruta calculada para compra {}", compraId);
        return ResponseEntity.accepted().body(route);
    }

    // ========== Endpoints Redis ==========

    @GetMapping("/redis/active")
    public ResponseEntity<List<DeliveryDTO>> obtenerEntregasActivasRedis() {
        return ResponseEntity.ok(deliveryRedisService.obtenerEntregasActivas());
    }

    @PostMapping("/redis/start")
    public ResponseEntity<Void> iniciarEntrega(@RequestBody DeliveryDTO request) {
        deliveryRedisService.iniciarEntrega(request);
        return ResponseEntity.ok().build();
    }

    /**
     * Inicia una entrega calculando la ruta automáticamente desde compraId
     */
    @PostMapping("/redis/start-from-compra/{compraId}")
    public ResponseEntity<DeliveryDTO> iniciarEntregaDesdeCompra(
            @PathVariable Long compraId,
            @RequestParam(required = false) String driverId,
            @RequestParam(required = false) String deliveryId) {
        // Calcular la ruta
        RutaDTO route = rutasService.calcularRutaOptima(compraId);
        
        // Crear DeliveryDTO con la ruta
        DeliveryDTO status = DeliveryDTO.builder()
                .deliveryId(deliveryId != null ? deliveryId : route.getRouteId().toString())
                .driverId(driverId)
                .compraId(compraId)
                .clienteId(route.getClienteId())
                .route(route)
                .build();
        
        deliveryRedisService.iniciarEntrega(status);
        return ResponseEntity.ok(status);
    }

    @PutMapping("/redis/{deliveryId}/status")
    public ResponseEntity<Void> updateStatus(
            @PathVariable String deliveryId,
            @RequestParam String status) {
        deliveryRedisService.actualizarEstadoEntrega(deliveryId, status);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/redis/{deliveryId}/complete")
    public ResponseEntity<Void> completarEntrega(@PathVariable String deliveryId) {
        deliveryRedisService.completarEntrega(deliveryId);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/redis/{deliveryId}")
    public ResponseEntity<DeliveryDTO> obtenerEntrega(@PathVariable String deliveryId) {
        DeliveryDTO delivery = deliveryRedisService.obtenerEntrega(deliveryId);
        return delivery != null 
            ? ResponseEntity.ok(delivery) 
            : ResponseEntity.notFound().build();
    }

    /**
     * Obtiene rutas rankeadas por eficiencia para una compra.
     * Genera múltiples alternativas de ruta y las rankea usando el modelo de ML.
     */
    @GetMapping("/compras/{compraId}/ranked-routes")
    public ResponseEntity<RankRutasResponseDTO> getRankedRoutes(
            @PathVariable Long compraId,
            @RequestParam(required = false, defaultValue = "3") Integer topK) {
        log.info("Obteniendo rutas rankeadas para compra {}", compraId);
        RankRutasResponseDTO rankedRoutes = rutasService.getRankedRoutes(compraId, topK);
        return ResponseEntity.ok(rankedRoutes);
    }

    /**
     * Endpoint dedicado para AgentAuto que crea una entrega directamente
     * sin pasar por las validaciones de iniciarEntregaSiCompraLista.
     * 
     * Este endpoint:
     * 1. Calcula la ruta (persiste automáticamente en DB)
     * 2. Crea la entrega en Redis
     * 3. Inicia la simulación
     * 
     * Bypassa todas las validaciones de items aprobados y estado de compra.
     */
    @PostMapping("/agentauto/compras/{compraId}/create-delivery")
    public ResponseEntity<?> crearEntregaParaAgenteAutomatico(@PathVariable Long compraId) {
        log.info("🤖 [AgentAuto] Creando entrega directamente para compra {} (bypassing validaciones)", compraId);
        
        try {
            // Verificar que la compra existe
            if (!compraRepository.existsById(compraId)) {
                log.warn("🤖 [AgentAuto] Compra {} no encontrada", compraId);
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("error", "Compra no encontrada: " + compraId));
            }
            
            // Verificar si ya existe una entrega para esta compra
            DeliveryDTO existingDelivery = deliveryRedisService.findDeliveryByCompraId(compraId);
            if (existingDelivery != null) {
                log.info("🤖 [AgentAuto] Entrega ya existe para compra {} - deliveryId: {}", 
                        compraId, existingDelivery.getDeliveryId());
                Map<String, Object> response = new HashMap<>();
                response.put("message", "Entrega ya existe");
                response.put("deliveryId", existingDelivery.getDeliveryId());
                response.put("compraId", compraId);
                return ResponseEntity.ok(response);
            }
            
            // 1. Calcular ruta (esto persiste automáticamente en DB via persistRouteLog)
            log.info("🤖 [AgentAuto] Calculando ruta para compra {}", compraId);
            RutaDTO route = rutasService.calcularRutaOptima(compraId);
            String routeIdStr = route.getRouteId() != null ? route.getRouteId().toString() : null;
            log.info("🤖 [AgentAuto] ✓ Ruta calculada y persistida en DB - routeId: {}, compraId: {}", routeIdStr, compraId);
            
            // Obtener clienteId de la compra
            Long clienteId = compraRepository.findById(compraId)
                .map(compra -> compra.getCliente() != null ? compra.getCliente().getClienteId() : null)
                .orElse(null);
            
            // 2. Crear entrega en Redis
            String deliveryId = routeIdStr != null ? routeIdStr : "delivery-" + compraId;
            DeliveryDTO deliveryStatus = DeliveryDTO.builder()
                    .deliveryId(deliveryId)
                    .driverId(null)
                    .compraId(compraId)
                    .clienteId(clienteId)
                    .route(route)
                    .build();
            
            log.info("🤖 [AgentAuto] Creando entrega en Redis - deliveryId: {}, compraId: {}, clienteId: {}", 
                    deliveryId, compraId, clienteId);
            deliveryRedisService.iniciarEntrega(deliveryStatus);
            log.info("🤖 [AgentAuto] ✓ Entrega creada en Redis - deliveryId: {}", deliveryId);
            
            
            // Respuesta exitosa
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Entrega creada exitosamente");
            response.put("deliveryId", deliveryId);
            response.put("compraId", compraId);
            response.put("clienteId", clienteId);
            response.put("routeId", routeIdStr);
            
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            log.error("🤖 [AgentAuto] ✗ Error al crear entrega para compra {}: {}", compraId, e.getMessage(), e);
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("success", false);
            errorResponse.put("error", "Error al crear entrega: " + e.getMessage());
            errorResponse.put("compraId", compraId);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(errorResponse);
        }
    }
}
