package com.amazin.app.delivery.service;

import com.amazin.app.delivery.dto.RouteDTO;
import com.amazin.app.delivery.dto.RouteWaypointDTO;
import com.amazin.app.delivery.dto.RankRoutesRequestDTO;
import com.amazin.app.delivery.dto.RankRoutesResponseDTO;
import com.amazin.app.delivery.dto.RankedRouteDTO;
import com.amazin.app.delivery.model.DeliveryRouteLogEntity;
import com.amazin.app.delivery.repository.DeliveryRouteLogRepository;
import com.amazin.app.location.model.LocationEntity;
import com.amazin.app.business.model.BusinessEntity;
import com.amazin.app.transaction.purchase.model.PurchaseEntity;
import com.amazin.app.transaction.purchase.model.PurchaseItemEntity;
import com.amazin.app.transaction.purchase.repository.PurchaseItemRepository;
import com.amazin.app.transaction.purchase.repository.PurchaseRepository;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.util.CollectionUtils;
import org.springframework.web.client.RestTemplate;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@Slf4j
@RequiredArgsConstructor
public class RoutesService {

    private static final double MAX_CITY_DISTANCE_KM = 10.0;
    private static final double MIN_SIM_SECONDS = 20.0;
    private static final double MAX_SIM_SECONDS = 60.0;

    private final PurchaseRepository purchaseRepository;
    private final PurchaseItemRepository purchaseItemRepository;
    private final DeliveryRouteLogRepository deliveryRouteLogRepository;
    private final ObjectMapper objectMapper;
    private final RestTemplate restTemplate = new RestTemplate();

    @Value("${app.routing.osrm-url:https://router.project-osrm.org/route/v1/driving}")
    private String osrmBaseUrl;

    @Value("${app.routing.router-api-url:http://localhost:5000}")
    private String routerApiUrl;

    public RouteDTO calculateOptimalRoute(Long purchaseId) {
        PurchaseEntity purchase = purchaseRepository.findById(purchaseId)
                .orElseThrow(() -> new IllegalArgumentException("Purchase no encontrada: " + purchaseId));

        List<PurchaseItemEntity> purchaseItems = purchaseItemRepository.findByPurchase_PurchaseId(purchaseId);
        if (CollectionUtils.isEmpty(purchaseItems)) {
            throw new IllegalStateException("No existen items asociados a la purchase " + purchaseId);
        }

        LocationEntity customerLocation = Optional.ofNullable(purchase.getCustomer())
                .map(c -> c.getLocation())
                .orElseThrow(() -> new IllegalStateException("El customer no tiene localización registrada"));

        Coordinate customerCoordinate = toCoordinate(customerLocation, "customer");

        List<StoreWaypoint> storeWaypoints = aggregateStoreWaypoints(purchaseItems);
        if (storeWaypoints.isEmpty()) {
            throw new IllegalStateException("No hay stores con location válida para la purchase " + purchaseId);
        }

        // Intentar primero get route de AmazinRouter (votada por las stores)
        try {
            log.info("🚛 [DeliveryRoute] Intentando get route de AmazinRouter para purchase {}", purchaseId);
            RankRoutesResponseDTO rankedRoutes = getRankedRoutes(purchaseId, 1);
            
            if (rankedRoutes != null && rankedRoutes.getRankedRoutes() != null 
                    && !rankedRoutes.getRankedRoutes().isEmpty()) {
                RankedRouteDTO selectedRoute = rankedRoutes.getRankedRoutes().get(0);
                log.info("🚛 [DeliveryRoute] ✓ Route de AmazinRouter obtenida - routeIndex: {}, efficiency: {}%", 
                        selectedRoute.getRouteIndex(), selectedRoute.getEfficiencyPercentage());
                
                // Convertir RankedRouteDTO a RouteDTO
                RouteDTO routeDTO = buildRouteDTOFromRankedRoute(purchase, storeWaypoints, 
                        customerCoordinate, selectedRoute);
                persistRouteLog(routeDTO, extractOrderedStoresFromRankedRoute(storeWaypoints, selectedRoute));
                
                log.info("🚛 [DeliveryRoute] ✓ Route generada desde AmazinRouter para purchase {}", purchaseId);
                return routeDTO;
            }
        } catch (Exception e) {
            log.warn("🚛 [DeliveryRoute] ⚠️ No se pudo get route de AmazinRouter para purchase {}: {}. " +
                    "Usando OSRM como fallback.", purchaseId, e.getMessage());
        }

        // Fallback a OSRM si AmazinRouter no está available o falla
        log.info("🚛 [DeliveryRoute] Usando OSRM como fallback para purchase {}", purchaseId);
        List<StoreWaypoint> orderedStores = orderWaypoints(storeWaypoints);

        List<Coordinate> coordinates = new ArrayList<>();
        orderedStores.forEach(store -> coordinates.add(new Coordinate(store.lat(), store.lon())));
        coordinates.add(customerCoordinate); // final destination

        OsrmRouteResponse routeResponse = requestRouteFromOsrm(coordinates);
        OsrmRouteResponse.Route osrmRoute = routeResponse.firstRoute()
                .orElseThrow(() -> new IllegalStateException("OSRM no devolvió una route válida"));

        RouteDTO routeDTO = buildRouteDTO(purchase, orderedStores, customerCoordinate, osrmRoute);
        persistRouteLog(routeDTO, orderedStores);

        return routeDTO;
    }

    public Optional<RouteDTO> getLatestRoute(Long purchaseId) {
        return deliveryRouteLogRepository.findTopByPurchaseIdOrderByCreatedAtDesc(purchaseId)
                .flatMap(log -> deserializeRoute(log.getRoutePayloadJson()));
    }

    public Optional<RouteDTO> findByRouteId(UUID routeId) {
        return deliveryRouteLogRepository.findByRouteId(routeId)
                .flatMap(log -> deserializeRoute(log.getRoutePayloadJson()));
    }


    /**
     * Obtiene routes rankeadas por eficiencia desde el service de router externo.
     * Genera alternativas de route basadas en los items de purchase y las rankea.
     */
    public RankRoutesResponseDTO getRankedRoutes(Long purchaseId, Integer topK) {
        PurchaseEntity purchase = purchaseRepository.findById(purchaseId)
                .orElseThrow(() -> new IllegalArgumentException("Purchase no encontrada: " + purchaseId));

        List<PurchaseItemEntity> purchaseItems = purchaseItemRepository.findByPurchase_PurchaseId(purchaseId);
        if (CollectionUtils.isEmpty(purchaseItems)) {
            throw new IllegalStateException("No existen items asociados a la purchase " + purchaseId);
        }

        LocationEntity customerLocation = Optional.ofNullable(purchase.getCustomer())
                .map(c -> c.getLocation())
                .orElseThrow(() -> new IllegalStateException("El customer no tiene localización registrada"));

        Coordinate customerCoordinate = toCoordinate(customerLocation, "customer");
        List<StoreWaypoint> storeWaypoints = aggregateStoreWaypoints(purchaseItems);
        if (storeWaypoints.isEmpty()) {
            throw new IllegalStateException("No hay stores con location válida para la purchase " + purchaseId);
        }

        // generate alternativas de route (permutaciones de stores)
        List<Map<String, Object>> routeAlternatives = generateRouteAlternatives(storeWaypoints, customerCoordinate);
        log.info("Generadas {} alternativas de route para purchase {} (stores: {}, topK solicitado: {})", 
                routeAlternatives.size(), purchaseId, storeWaypoints.size(), topK);

        // Preparar request para el router API
        int finalTopK = topK != null ? topK : 3;
        RankRoutesRequestDTO request = RankRoutesRequestDTO.builder()
                .routeAlternatives(routeAlternatives)
                .topK(finalTopK)
                .build();
        log.debug("Request al router API: {} alternativas, topK={}", routeAlternatives.size(), finalTopK);

        // Llamar al router API
        try {
            String url = routerApiUrl + "/rank-routes";
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            HttpEntity<RankRoutesRequestDTO> entity = new HttpEntity<>(request, headers);

            ResponseEntity<RankRoutesResponseDTO> response = restTemplate.exchange(
                    url,
                    HttpMethod.POST,
                    entity,
                    RankRoutesResponseDTO.class
            );

            if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
                RankRoutesResponseDTO body = response.getBody();
                int routesCount = body.getRankedRoutes() != null ? body.getRankedRoutes().size() : 0;
                log.info("Routes rankeadas retrieved successfully para purchase {}: {} routes encontradas", purchaseId, routesCount);
                if (routesCount > 0) {
                    log.debug("Primera route: routeIndex={}, efficiencyScore={}, efficiencyPercentage={}%", 
                            body.getRankedRoutes().get(0).getRouteIndex(),
                            body.getRankedRoutes().get(0).getEfficiencyScore(),
                            body.getRankedRoutes().get(0).getEfficiencyPercentage());
                }
                return body;
            } else {
                throw new IllegalStateException("El router API no devolvió una response válida");
            }
        } catch (Exception e) {
            log.error("Failed to llamar al router API para purchase {}", purchaseId, e);
            throw new IllegalStateException("Failed to get routes rankeadas: " + e.getMessage(), e);
        }
    }

    // genera alternativas de route basadas en permutaciones de stores
    // limita a máximo 5 permutaciones si hay muchas
    private List<Map<String, Object>> generateRouteAlternatives(List<StoreWaypoint> stores, Coordinate destination) {
        List<Map<String, Object>> alternatives = new ArrayList<>();
        
        // generate permutaciones de stores
        List<List<StoreWaypoint>> permutations = generatePermutations(stores);
        
        // limitar a máximo 5 permutaciones si hay muchas
        int maxPermutations = Math.min(permutations.size(), 5);
        if (permutations.size() > 5) {
            Collections.shuffle(permutations);
        }
        
        log.debug("Generando {} alternativas de route de {} permutaciones posibles (stores: {})", 
                maxPermutations, permutations.size(), stores.size());
        
        for (int i = 0; i < maxPermutations; i++) {
            List<StoreWaypoint> perm = permutations.get(i);
            List<Map<String, Object>> waypoints = new ArrayList<>();
            
            // add waypoints de stores en el orden de la permutación
            for (StoreWaypoint store : perm) {
                Map<String, Object> waypoint = new HashMap<>();
                waypoint.put("lat", store.lat());
                waypoint.put("lon", store.lon());
                waypoint.put("name", store.name());
                waypoints.add(waypoint);
            }
            
            // add destino al final
            Map<String, Object> destWaypoint = new HashMap<>();
            destWaypoint.put("lat", destination.lat());
            destWaypoint.put("lon", destination.lon());
            destWaypoint.put("name", "Destino");
            waypoints.add(destWaypoint);
            
            Map<String, Object> alternative = new HashMap<>();
            alternative.put("waypoints", waypoints);
            alternative.put("name", "Route " + (i + 1));
            alternatives.add(alternative);
        }
        
        return alternatives;
    }

    /**
     * Genera permutaciones de una lista de stores (solo para listas pequeñas)
     */
    private List<List<StoreWaypoint>> generatePermutations(List<StoreWaypoint> stores) {
        List<List<StoreWaypoint>> result = new ArrayList<>();
        if (stores.size() == 1) {
            result.add(new ArrayList<>(stores));
            return result;
        }
        // Implementación simple de permutaciones
        permuteHelper(stores, 0, result);
        return result;
    }

    private void permuteHelper(List<StoreWaypoint> stores, int start, List<List<StoreWaypoint>> result) {
        if (start >= stores.size()) {
            result.add(new ArrayList<>(stores));
            return;
        }
        for (int i = start; i < stores.size(); i++) {
            // Swap
            StoreWaypoint temp = stores.get(start);
            stores.set(start, stores.get(i));
            stores.set(i, temp);
            
            permuteHelper(stores, start + 1, result);
            
            // Swap back
            temp = stores.get(start);
            stores.set(start, stores.get(i));
            stores.set(i, temp);
        }
    }

    public void updateRendimiento(UUID routeId, RouteDTO.RoutePerformance performance, String deviationsJson) {
        deliveryRouteLogRepository.findByRouteId(routeId).ifPresent(log -> {
            log.setActualDurationSeconds(performance.getActualDurationSeconds());
            log.setActualDistanceMeters(performance.getActualDistanceMeters());
            log.setSimulationStartedAt(performance.getStartedAt());
            log.setSimulationFinishedAt(performance.getCompletedAt());
            log.setDeviationsJson(deviationsJson);
            deliveryRouteLogRepository.save(log);
        });
    }

    private void persistRouteLog(RouteDTO routeDTO, List<StoreWaypoint> orderedStores) {
        DeliveryRouteLogEntity logEntity = new DeliveryRouteLogEntity();
        logEntity.setRouteId(routeDTO.getRouteId());
        logEntity.setPurchaseId(routeDTO.getPurchaseId());
        logEntity.setCustomerId(routeDTO.getCustomerId());
        logEntity.setNumberOfStores(orderedStores.size());
        logEntity.setTotalDistanceMeters(routeDTO.getMetrics().getTotalDistanceMeters());
        logEntity.setTotalDurationSeconds(routeDTO.getMetrics().getTotalDurationSeconds());
        logEntity.setSimulatedDurationSeconds(routeDTO.getMetrics().getSimulatedDurationSeconds());
        logEntity.setOsrmDurationSeconds(routeDTO.getMetrics().getOsrmDurationSeconds());
        logEntity.setRoutePayloadJson(serialize(routeDTO));
        logEntity.setFeaturesJson(buildFeaturesPayload(routeDTO));

        deliveryRouteLogRepository.save(logEntity);
    }

    private RouteDTO buildRouteDTO(
            PurchaseEntity purchase,
            List<StoreWaypoint> orderedStores,
            Coordinate customerCoordinate,
            OsrmRouteResponse.Route osrmRoute) {

        UUID routeId = UUID.randomUUID();
        LocalDateTime now = LocalDateTime.now();

        List<Double> legDistances = osrmRoute.legs().stream()
                .map(OsrmRouteResponse.Leg::distance)
                .collect(Collectors.toList());
        List<Double> legDurations = osrmRoute.legs().stream()
                .map(OsrmRouteResponse.Leg::duration)
                .collect(Collectors.toList());

        List<List<Double>> geometry = osrmRoute.geometry().coordinates().stream()
                .map(coord -> List.of(coord.get(1), coord.get(0))) // convert to [lat, lon]
                .collect(Collectors.toList());

        Long customerId = purchase.getCustomer().getCustomerId();
        List<RouteWaypointDTO> waypointDTOs = buildWaypointDTOs(
                orderedStores,
                legDistances,
                legDurations,
                customerCoordinate,
                customerId);

        double totalDistance = osrmRoute.distance();
        double osrmDuration = osrmRoute.duration();
        double simulatedDuration = scaleDurationForDemo(totalDistance);

        RouteDTO.RouteMetrics metrics = RouteDTO.RouteMetrics.builder()
                .totalDistanceMeters(totalDistance)
                .totalDurationSeconds(osrmDuration)
                .osrmDurationSeconds(osrmDuration)
                .simulatedDurationSeconds(simulatedDuration)
                .legDistancesMeters(legDistances)
                .legDurationsSeconds(legDurations)
                .routeGeometry(geometry)
                .build();

        RouteDTO.RoutePerformance performance = RouteDTO.RoutePerformance.builder()
                .build();

        return RouteDTO.builder()
                .routeId(routeId)
                .purchaseId(purchase.getPurchaseId())
                .customerId(purchase.getCustomer().getCustomerId())
                .waypoints(waypointDTOs)
                .metrics(metrics)
                .performance(performance)
                .createdAt(now)
                .build();
    }

    /**
     * Construye un RouteDTO desde una route rankeada de AmazinRouter
     */
    private RouteDTO buildRouteDTOFromRankedRoute(
            PurchaseEntity purchase,
            List<StoreWaypoint> storeWaypoints,
            Coordinate customerCoordinate,
            RankedRouteDTO rankedRoute) {

        UUID routeId = UUID.randomUUID();
        LocalDateTime now = LocalDateTime.now();

        // Convertir geometry de [lon, lat] a [lat, lon]
        List<List<Double>> geometry = rankedRoute.getGeometry() != null
                ? rankedRoute.getGeometry().stream()
                        .map(coord -> {
                            // Coordenadas vienen como [lon, lat] desde GeoJSON
                            if (coord.size() >= 2) {
                                return List.of(coord.get(1), coord.get(0)); // Convertir a [lat, lon]
                            }
                            return coord;
                        })
                        .collect(Collectors.toList())
                : new ArrayList<>();

        // Extract ordered waypoints from the ranked route
        List<StoreWaypoint> orderedStores = extractOrderedStoresFromRankedRoute(storeWaypoints, rankedRoute);

        // Calculate distances and durations of the legs
        List<Double> legDistances = new ArrayList<>();
        List<Double> legDurations = new ArrayList<>();
        
        double totalDistanceMeters = rankedRoute.getDistanceKm() * 1000.0;
        double totalDurationSeconds = rankedRoute.getDurationMinutes() * 60.0;
        
        // Distribute distance and duration among the legs
        int numLegs = orderedStores.size() + 1; // stores + destination
        double avgLegDistance = totalDistanceMeters / numLegs;
        double avgLegDuration = totalDurationSeconds / numLegs;
        
        for (int i = 0; i < numLegs; i++) {
            legDistances.add(avgLegDistance);
            legDurations.add(avgLegDuration);
        }

        Long customerId = purchase.getCustomer().getCustomerId();
        List<RouteWaypointDTO> waypointDTOs = buildWaypointDTOs(
                orderedStores,
                legDistances,
                legDurations,
                customerCoordinate,
                customerId);

        double simulatedDuration = scaleDurationForDemo(totalDistanceMeters);

        RouteDTO.RouteMetrics metrics = RouteDTO.RouteMetrics.builder()
                .totalDistanceMeters(totalDistanceMeters)
                .totalDurationSeconds(totalDurationSeconds)
                .osrmDurationSeconds(totalDurationSeconds)
                .simulatedDurationSeconds(simulatedDuration)
                .legDistancesMeters(legDistances)
                .legDurationsSeconds(legDurations)
                .routeGeometry(geometry)
                .build();

        RouteDTO.RoutePerformance performance = RouteDTO.RoutePerformance.builder()
                .build();

        return RouteDTO.builder()
                .routeId(routeId)
                .purchaseId(purchase.getPurchaseId())
                .customerId(purchase.getCustomer().getCustomerId())
                .waypoints(waypointDTOs)
                .metrics(metrics)
                .performance(performance)
                .createdAt(now)
                .build();
    }

    /**
     * Extrae el orden de stores desde una route rankeada de AmazinRouter
     */
    private List<StoreWaypoint> extractOrderedStoresFromRankedRoute(
            List<StoreWaypoint> storeWaypoints,
            RankedRouteDTO rankedRoute) {

        if (rankedRoute.getWaypoints() == null || rankedRoute.getWaypoints().isEmpty()) {
            log.warn("Route rankeada no tiene waypoints, usando orden original");
            return storeWaypoints;
        }

        // Create un mapa de businessId -> StoreWaypoint para search rápida
        Map<Long, StoreWaypoint> storeMap = storeWaypoints.stream()
                .collect(Collectors.toMap(
                        StoreWaypoint::businessId,
                        store -> store,
                        (existing, replacement) -> existing
                ));

        // Extract waypoints en el orden de la route rankeada
        List<StoreWaypoint> orderedStores = new ArrayList<>();
        for (Map<String, Object> waypoint : rankedRoute.getWaypoints()) {
            Object businessIdObj = waypoint.get("businessId");
            if (businessIdObj != null) {
                Long businessId = businessIdObj instanceof Number
                        ? ((Number) businessIdObj).longValue()
                        : Long.parseLong(businessIdObj.toString());
                
                StoreWaypoint store = storeMap.get(businessId);
                if (store != null && !orderedStores.contains(store)) {
                    orderedStores.add(store);
                }
            }
        }

        // Si no se findon all las stores, add las faltantes al final
        for (StoreWaypoint store : storeWaypoints) {
            if (!orderedStores.contains(store)) {
                orderedStores.add(store);
            }
        }

        return orderedStores;
    }

    private List<RouteWaypointDTO> buildWaypointDTOs(
            List<StoreWaypoint> orderedStores,
            List<Double> legDistances,
            List<Double> legDurations,
            Coordinate customerCoordinate,
            Long customerId) {

        List<RouteWaypointDTO> waypointDTOs = new ArrayList<>();
        double cumulativeDistance = 0d;
        double cumulativeDuration = 0d;

        for (int i = 0; i < orderedStores.size(); i++) {
            StoreWaypoint store = orderedStores.get(i);
            if (i > 0) {
                cumulativeDistance += legDistances.get(i - 1);
                cumulativeDuration += legDurations.get(i - 1);
            }
            waypointDTOs.add(RouteWaypointDTO.builder()
                    .sequence(i)
                    .type("store")
                    .businessId(store.businessId())
                    .lat(store.lat())
                    .lon(store.lon())
                    .itemsCount(store.itemsCount())
                    .cumulativeDistanceMeters(cumulativeDistance)
                    .cumulativeDurationSeconds(cumulativeDuration)
                    .build());
        }

        // Add destination
        if (!legDistances.isEmpty()) {
            cumulativeDistance += legDistances.get(legDistances.size() - 1);
            cumulativeDuration += legDurations.get(legDurations.size() - 1);
        }

        waypointDTOs.add(RouteWaypointDTO.builder()
                .sequence(orderedStores.size())
                .type("destination")
                .customerId(customerId)
                .lat(customerCoordinate.lat())
                .lon(customerCoordinate.lon())
                .cumulativeDistanceMeters(cumulativeDistance)
                .cumulativeDurationSeconds(cumulativeDuration)
                .build());

        return waypointDTOs;
    }

    private double scaleDurationForDemo(double totalDistanceMeters) {
        double distanceKm = totalDistanceMeters / 1000d;
        double normalized = Math.min(1d, distanceKm / MAX_CITY_DISTANCE_KM);
        return MIN_SIM_SECONDS + ((MAX_SIM_SECONDS - MIN_SIM_SECONDS) * normalized);
    }


    private List<StoreWaypoint> aggregateStoreWaypoints(List<PurchaseItemEntity> purchaseItems) {
        Map<Long, StoreWaypoint> storeMap = new LinkedHashMap<>();

        for (PurchaseItemEntity item : purchaseItems) {
            BusinessEntity business = item.getBusiness();
            if (business == null || business.getLocation() == null) {
                continue;
            }

            Coordinate coord = toCoordinate(business.getLocation(), "business " + business.getBusinessId());
            storeMap.compute(business.getBusinessId(), (id, existing) -> {
                int items = item.getQuantity() != null ? item.getQuantity() : 1;
                if (existing == null) {
                    return new StoreWaypoint(
                            business.getBusinessId(),
                            business.getName(),
                            coord.lat(),
                            coord.lon(),
                            items
                    );
                } else {
                    return new StoreWaypoint(
                            existing.businessId(),
                            existing.name(),
                            existing.lat(),
                            existing.lon(),
                            existing.itemsCount() + items
                    );
                }
            });
        }

        return new ArrayList<>(storeMap.values());
    }

    private List<StoreWaypoint> orderWaypoints(List<StoreWaypoint> storeWaypoints) {
        if (storeWaypoints.size() <= 1) {
            return storeWaypoints;
        }
        List<StoreWaypoint> ordered = new ArrayList<>();
        List<StoreWaypoint> remaining = new ArrayList<>(storeWaypoints);

        StoreWaypoint current = remaining.remove(0);
        ordered.add(current);

        while (!remaining.isEmpty()) {
            final StoreWaypoint currentFinal = current;
            StoreWaypoint next = remaining.stream()
                    .min(Comparator.comparingDouble(sw -> distance(currentFinal, sw)))
                    .orElseThrow();
            ordered.add(next);
            remaining.remove(next);
            current = next;
        }
        return ordered;
    }

    private double distance(StoreWaypoint a, StoreWaypoint b) {
        return haversine(
                new Coordinate(a.lat(), a.lon()),
                new Coordinate(b.lat(), b.lon())
        );
    }

    private double haversine(Coordinate a, Coordinate b) {
        double R = 6371000d; // meters
        double dLat = Math.toRadians(b.lat() - a.lat());
        double dLon = Math.toRadians(b.lon() - a.lon());
        double lat1 = Math.toRadians(a.lat());
        double lat2 = Math.toRadians(b.lat());

        double sinLat = Math.sin(dLat / 2);
        double sinLon = Math.sin(dLon / 2);

        double c = 2 * Math.atan2(Math.sqrt(
                sinLat * sinLat + Math.cos(lat1) * Math.cos(lat2) * sinLon * sinLon
        ), Math.sqrt(1 - (sinLat * sinLat + Math.cos(lat1) * Math.cos(lat2) * sinLon * sinLon)));

        return R * c;
    }

    private Coordinate toCoordinate(LocationEntity location, String owner) {
        BigDecimal lat = location.getLatitude();
        BigDecimal lon = location.getLongitude();
        if (lat == null || lon == null) {
            throw new IllegalStateException("Latitude/longitude faltantes para " + owner);
        }
        return new Coordinate(lat.doubleValue(), lon.doubleValue());
    }

    private OsrmRouteResponse requestRouteFromOsrm(List<Coordinate> coordinates) {
        String coordinatePath = coordinates.stream()
                .map(coord -> coord.lon() + "," + coord.lat())
                .collect(Collectors.joining(";"));

        String url = String.format("%s/%s?overview=full&geometries=geojson&steps=false", osrmBaseUrl, coordinatePath);
        OsrmRouteResponse response = restTemplate.getForObject(url, OsrmRouteResponse.class);
        if (response == null || !"Ok".equalsIgnoreCase(response.code())) {
            throw new IllegalStateException("Failed to get OSRM: " + (response != null ? response.message() : "sin response"));
        }
        return response;
    }


    private String buildFeaturesPayload(RouteDTO dto) {
        Map<String, Object> payload = new HashMap<>();
        payload.put("route_id", dto.getRouteId().toString());
        payload.put("timestamp", dto.getCreatedAt() != null ? dto.getCreatedAt().toString() : LocalDateTime.now().toString());
        payload.put("purchase_id", dto.getPurchaseId());

        List<Map<String, Object>> waypointPayload = dto.getWaypoints().stream()
                .map(wp -> {
                    Map<String, Object> map = new HashMap<>();
                    map.put("sequence", wp.getSequence());
                    map.put("type", wp.getType());
                    map.put("business_id", wp.getBusinessId());
                    map.put("customer_id", wp.getCustomerId());
                    map.put("lat", wp.getLat());
                    map.put("lon", wp.getLon());
                    map.put("items_count", wp.getItemsCount());
                    return map;
                })
                .collect(Collectors.toList());
        payload.put("waypoints", waypointPayload);

        Map<String, Object> metrics = new HashMap<>();
        metrics.put("total_distance_meters", dto.getMetrics().getTotalDistanceMeters());
        metrics.put("total_duration_seconds", dto.getMetrics().getTotalDurationSeconds());
        metrics.put("simulated_duration_seconds", dto.getMetrics().getSimulatedDurationSeconds());
        metrics.put("leg_distances", dto.getMetrics().getLegDistancesMeters());
        metrics.put("leg_durations", dto.getMetrics().getLegDurationsSeconds());
        payload.put("route_metrics", metrics);

        try {
            return objectMapper.writeValueAsString(payload);
        } catch (JsonProcessingException e) {
            log.warn("No se pudo serializar payload de características", e);
            return "{}";
        }
    }

    private Optional<RouteDTO> deserializeRoute(String payloadJson) {
        if (payloadJson == null) {
            return Optional.empty();
        }
        try {
            return Optional.of(objectMapper.readValue(payloadJson, RouteDTO.class));
        } catch (JsonProcessingException e) {
            log.error("No se pudo deserialize la route almacenada", e);
            return Optional.empty();
        }
    }

    private String serialize(RouteDTO dto) {
        try {
            return objectMapper.writeValueAsString(dto);
        } catch (JsonProcessingException e) {
            throw new IllegalStateException("No se pudo serializar la route", e);
        }
    }

    private record Coordinate(double lat, double lon) {}

    private record StoreWaypoint(Long businessId, String name, double lat, double lon, int itemsCount) {}

    private record OsrmRouteResponse(String code,
                                     String message,
                                     List<Route> routes) {
        Optional<Route> firstRoute() {
            return routes == null || routes.isEmpty() ? Optional.empty() : Optional.of(routes.get(0));
        }

        record Route(double distance, double duration, Geometry geometry, List<Leg> legs) {}
        record Geometry(String type, List<List<Double>> coordinates) {}
        record Leg(double distance, double duration) {}
    }
}

