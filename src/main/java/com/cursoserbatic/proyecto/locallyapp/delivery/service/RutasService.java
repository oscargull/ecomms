package com.cursoserbatic.proyecto.locallyapp.delivery.service;

import com.cursoserbatic.proyecto.locallyapp.delivery.dto.RutaDTO;
import com.cursoserbatic.proyecto.locallyapp.delivery.dto.RutaWaypointDTO;
import com.cursoserbatic.proyecto.locallyapp.delivery.dto.RankRutasRequestDTO;
import com.cursoserbatic.proyecto.locallyapp.delivery.dto.RankRutasResponseDTO;
import com.cursoserbatic.proyecto.locallyapp.delivery.dto.RankedRutaDTO;
import com.cursoserbatic.proyecto.locallyapp.delivery.model.DeliveryRouteLogEntity;
import com.cursoserbatic.proyecto.locallyapp.delivery.repository.DeliveryRouteLogRepository;
import com.cursoserbatic.proyecto.locallyapp.localizacion.model.LocalizacionEntity;
import com.cursoserbatic.proyecto.locallyapp.negocio.model.NegocioEntity;
import com.cursoserbatic.proyecto.locallyapp.transaccion.compra.model.CompraEntity;
import com.cursoserbatic.proyecto.locallyapp.transaccion.compra.model.CompraItemEntity;
import com.cursoserbatic.proyecto.locallyapp.transaccion.compra.repository.CompraItemRepository;
import com.cursoserbatic.proyecto.locallyapp.transaccion.compra.repository.CompraRepository;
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
public class RutasService {

    private static final double MAX_CITY_DISTANCE_KM = 10.0;
    private static final double MIN_SIM_SECONDS = 20.0;
    private static final double MAX_SIM_SECONDS = 60.0;

    private final CompraRepository compraRepository;
    private final CompraItemRepository compraItemRepository;
    private final DeliveryRouteLogRepository deliveryRouteLogRepository;
    private final ObjectMapper objectMapper;
    private final RestTemplate restTemplate = new RestTemplate();

    @Value("${app.routing.osrm-url:https://router.project-osrm.org/route/v1/driving}")
    private String osrmBaseUrl;

    @Value("${app.routing.router-api-url}")
    private String routerApiUrl;

    public RutaDTO calcularRutaOptima(Long compraId) {
        CompraEntity compra = compraRepository.findById(compraId)
                .orElseThrow(() -> new IllegalArgumentException("Compra no encontrada: " + compraId));

        List<CompraItemEntity> compraItems = compraItemRepository.findByCompra_CompraId(compraId);
        if (CollectionUtils.isEmpty(compraItems)) {
            throw new IllegalStateException("No existen items asociados a la compra " + compraId);
        }

        LocalizacionEntity clienteLocation = Optional.ofNullable(compra.getCliente())
                .map(c -> c.getLocalizacion())
                .orElseThrow(() -> new IllegalStateException("El cliente no tiene localización registrada"));

        Coordinate clienteCoordinate = toCoordinate(clienteLocation, "cliente");

        List<StoreWaypoint> storeWaypoints = aggregateStoreWaypoints(compraItems);
        if (storeWaypoints.isEmpty()) {
            throw new IllegalStateException("No hay tiendas con ubicación válida para la compra " + compraId);
        }

        // Intentar primero obtener ruta de AmazinRouter (votada por las tiendas)
        try {
            log.info("🚛 [DeliveryRoute] Intentando obtener ruta de AmazinRouter para compra {}", compraId);
            RankRutasResponseDTO rankedRoutes = getRankedRoutes(compraId, 1);
            
            if (rankedRoutes != null && rankedRoutes.getRankedRutas() != null 
                    && !rankedRoutes.getRankedRutas().isEmpty()) {
                RankedRutaDTO selectedRoute = rankedRoutes.getRankedRutas().get(0);
                log.info("🚛 [DeliveryRoute] ✓ Ruta de AmazinRouter obtenida - routeIndex: {}, efficiency: {}%", 
                        selectedRoute.getRouteIndex(), selectedRoute.getEfficiencyPercentage());
                
                // Convertir RankedRutaDTO a RutaDTO
                RutaDTO routeDTO = buildRouteDTOFromRankedRoute(compra, storeWaypoints, 
                        clienteCoordinate, selectedRoute);
                persistRouteLog(routeDTO, extractOrderedStoresFromRankedRoute(storeWaypoints, selectedRoute));
                
                log.info("🚛 [DeliveryRoute] ✓ Ruta generada desde AmazinRouter para compra {}", compraId);
                return routeDTO;
            }
        } catch (Exception e) {
            log.warn("🚛 [DeliveryRoute] ⚠️ No se pudo obtener ruta de AmazinRouter para compra {}: {}. " +
                    "Usando OSRM como fallback.", compraId, e.getMessage());
        }

        // Fallback a OSRM si AmazinRouter no está disponible o falla
        log.info("🚛 [DeliveryRoute] Usando OSRM como fallback para compra {}", compraId);
        List<StoreWaypoint> orderedStores = orderWaypoints(storeWaypoints);

        List<Coordinate> coordinates = new ArrayList<>();
        orderedStores.forEach(store -> coordinates.add(new Coordinate(store.lat(), store.lon())));
        coordinates.add(clienteCoordinate); // final destination

        OsrmRouteResponse routeResponse = requestRouteFromOsrm(coordinates);
        OsrmRouteResponse.Route osrmRoute = routeResponse.firstRoute()
                .orElseThrow(() -> new IllegalStateException("OSRM no devolvió una ruta válida"));

        RutaDTO routeDTO = buildRouteDTO(compra, orderedStores, clienteCoordinate, osrmRoute);
        persistRouteLog(routeDTO, orderedStores);

        return routeDTO;
    }

    public Optional<RutaDTO> obtenerUltimaRuta(Long compraId) {
        return deliveryRouteLogRepository.findTopByCompraIdOrderByCreatedAtDesc(compraId)
                .flatMap(log -> deserializeRoute(log.getRoutePayloadJson()));
    }

    public Optional<RutaDTO> findByRouteId(UUID routeId) {
        return deliveryRouteLogRepository.findByRouteId(routeId)
                .flatMap(log -> deserializeRoute(log.getRoutePayloadJson()));
    }


    /**
     * Obtiene rutas rankeadas por eficiencia desde el servicio de router externo.
     * Genera alternativas de ruta basadas en los items de compra y las rankea.
     */
    public RankRutasResponseDTO getRankedRoutes(Long compraId, Integer topK) {
        CompraEntity compra = compraRepository.findById(compraId)
                .orElseThrow(() -> new IllegalArgumentException("Compra no encontrada: " + compraId));

        List<CompraItemEntity> compraItems = compraItemRepository.findByCompra_CompraId(compraId);
        if (CollectionUtils.isEmpty(compraItems)) {
            throw new IllegalStateException("No existen items asociados a la compra " + compraId);
        }

        LocalizacionEntity clienteLocation = Optional.ofNullable(compra.getCliente())
                .map(c -> c.getLocalizacion())
                .orElseThrow(() -> new IllegalStateException("El cliente no tiene localización registrada"));

        Coordinate clienteCoordinate = toCoordinate(clienteLocation, "cliente");
        List<StoreWaypoint> storeWaypoints = aggregateStoreWaypoints(compraItems);
        if (storeWaypoints.isEmpty()) {
            throw new IllegalStateException("No hay tiendas con ubicación válida para la compra " + compraId);
        }

        // generar alternativas de ruta (permutaciones de tiendas)
        List<Map<String, Object>> routeAlternatives = generateRouteAlternatives(storeWaypoints, clienteCoordinate);
        log.info("Generadas {} alternativas de ruta para compra {} (tiendas: {}, topK solicitado: {})", 
                routeAlternatives.size(), compraId, storeWaypoints.size(), topK);

        // Preparar request para el router API
        int finalTopK = topK != null ? topK : 3;
        RankRutasRequestDTO request = RankRutasRequestDTO.builder()
                .routeAlternatives(routeAlternatives)
                .topK(finalTopK)
                .build();
        log.debug("Request al router API: {} alternativas, topK={}", routeAlternatives.size(), finalTopK);

        // Llamar al router API
        try {
            String url = routerApiUrl + "/rank-routes";
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            HttpEntity<RankRutasRequestDTO> entity = new HttpEntity<>(request, headers);

            ResponseEntity<RankRutasResponseDTO> response = restTemplate.exchange(
                    url,
                    HttpMethod.POST,
                    entity,
                    RankRutasResponseDTO.class
            );

            if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
                RankRutasResponseDTO body = response.getBody();
                int routesCount = body.getRankedRutas() != null ? body.getRankedRutas().size() : 0;
                log.info("Rutas rankeadas obtenidas exitosamente para compra {}: {} rutas encontradas", compraId, routesCount);
                if (routesCount > 0) {
                    log.debug("Primera ruta: routeIndex={}, efficiencyScore={}, efficiencyPercentage={}%", 
                            body.getRankedRutas().get(0).getRouteIndex(),
                            body.getRankedRutas().get(0).getEfficiencyScore(),
                            body.getRankedRutas().get(0).getEfficiencyPercentage());
                }
                return body;
            } else {
                throw new IllegalStateException("El router API no devolvió una respuesta válida");
            }
        } catch (Exception e) {
            log.error("Error al llamar al router API para compra {}", compraId, e);
            throw new IllegalStateException("Error al obtener rutas rankeadas: " + e.getMessage(), e);
        }
    }

    // genera alternativas de ruta basadas en permutaciones de tiendas
    // limita a máximo 5 permutaciones si hay muchas
    private List<Map<String, Object>> generateRouteAlternatives(List<StoreWaypoint> stores, Coordinate destination) {
        List<Map<String, Object>> alternatives = new ArrayList<>();
        
        // generar permutaciones de tiendas
        List<List<StoreWaypoint>> permutations = generatePermutations(stores);
        
        // limitar a máximo 5 permutaciones si hay muchas
        int maxPermutations = Math.min(permutations.size(), 5);
        if (permutations.size() > 5) {
            Collections.shuffle(permutations);
        }
        
        log.debug("Generando {} alternativas de ruta de {} permutaciones posibles (tiendas: {})", 
                maxPermutations, permutations.size(), stores.size());
        
        for (int i = 0; i < maxPermutations; i++) {
            List<StoreWaypoint> perm = permutations.get(i);
            List<Map<String, Object>> waypoints = new ArrayList<>();
            
            // agregar waypoints de tiendas en el orden de la permutación
            for (StoreWaypoint store : perm) {
                Map<String, Object> waypoint = new HashMap<>();
                waypoint.put("lat", store.lat());
                waypoint.put("lon", store.lon());
                waypoint.put("name", store.nombre());
                waypoints.add(waypoint);
            }
            
            // agregar destino al final
            Map<String, Object> destWaypoint = new HashMap<>();
            destWaypoint.put("lat", destination.lat());
            destWaypoint.put("lon", destination.lon());
            destWaypoint.put("name", "Destino");
            waypoints.add(destWaypoint);
            
            Map<String, Object> alternative = new HashMap<>();
            alternative.put("waypoints", waypoints);
            alternative.put("name", "Ruta " + (i + 1));
            alternatives.add(alternative);
        }
        
        return alternatives;
    }

    /**
     * Genera permutaciones de una lista de tiendas (solo para listas pequeñas)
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

    public void actualizarRendimiento(UUID routeId, RutaDTO.RutaPerformance performance, String deviationsJson) {
        deliveryRouteLogRepository.findByRouteId(routeId).ifPresent(log -> {
            log.setActualDurationSeconds(performance.getActualDurationSeconds());
            log.setActualDistanceMeters(performance.getActualDistanceMeters());
            log.setSimulationStartedAt(performance.getStartedAt());
            log.setSimulationFinishedAt(performance.getCompletedAt());
            log.setDeviationsJson(deviationsJson);
            deliveryRouteLogRepository.save(log);
        });
    }

    private void persistRouteLog(RutaDTO routeDTO, List<StoreWaypoint> orderedStores) {
        DeliveryRouteLogEntity logEntity = new DeliveryRouteLogEntity();
        logEntity.setRouteId(routeDTO.getRouteId());
        logEntity.setCompraId(routeDTO.getCompraId());
        logEntity.setClienteId(routeDTO.getClienteId());
        logEntity.setNumberOfStores(orderedStores.size());
        logEntity.setTotalDistanceMeters(routeDTO.getMetrics().getTotalDistanceMeters());
        logEntity.setTotalDurationSeconds(routeDTO.getMetrics().getTotalDurationSeconds());
        logEntity.setSimulatedDurationSeconds(routeDTO.getMetrics().getSimulatedDurationSeconds());
        logEntity.setOsrmDurationSeconds(routeDTO.getMetrics().getOsrmDurationSeconds());
        logEntity.setRoutePayloadJson(serialize(routeDTO));
        logEntity.setFeaturesJson(buildFeaturesPayload(routeDTO));

        deliveryRouteLogRepository.save(logEntity);
    }

    private RutaDTO buildRouteDTO(
            CompraEntity compra,
            List<StoreWaypoint> orderedStores,
            Coordinate clienteCoordinate,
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

        Long clienteId = compra.getCliente().getClienteId();
        List<RutaWaypointDTO> waypointDTOs = buildWaypointDTOs(
                orderedStores,
                legDistances,
                legDurations,
                clienteCoordinate,
                clienteId);

        double totalDistance = osrmRoute.distance();
        double osrmDuration = osrmRoute.duration();
        double simulatedDuration = scaleDurationForDemo(totalDistance);

        RutaDTO.RutaMetrics metrics = RutaDTO.RutaMetrics.builder()
                .totalDistanceMeters(totalDistance)
                .totalDurationSeconds(osrmDuration)
                .osrmDurationSeconds(osrmDuration)
                .simulatedDurationSeconds(simulatedDuration)
                .legDistancesMeters(legDistances)
                .legDurationsSeconds(legDurations)
                .routeGeometry(geometry)
                .build();

        RutaDTO.RutaPerformance performance = RutaDTO.RutaPerformance.builder()
                .build();

        return RutaDTO.builder()
                .routeId(routeId)
                .compraId(compra.getCompraId())
                .clienteId(compra.getCliente().getClienteId())
                .waypoints(waypointDTOs)
                .metrics(metrics)
                .performance(performance)
                .createdAt(now)
                .build();
    }

    /**
     * Construye un RutaDTO desde una ruta rankeada de AmazinRouter
     */
    private RutaDTO buildRouteDTOFromRankedRoute(
            CompraEntity compra,
            List<StoreWaypoint> storeWaypoints,
            Coordinate clienteCoordinate,
            RankedRutaDTO rankedRoute) {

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

        // Extraer waypoints ordenados de la ruta rankeada
        List<StoreWaypoint> orderedStores = extractOrderedStoresFromRankedRoute(storeWaypoints, rankedRoute);

        // Calcular distancias y duraciones de los legs
        List<Double> legDistances = new ArrayList<>();
        List<Double> legDurations = new ArrayList<>();
        
        double totalDistanceMeters = rankedRoute.getDistanceKm() * 1000.0;
        double totalDurationSeconds = rankedRoute.getDurationMinutes() * 60.0;
        
        // Distribuir distancia y duración entre los legs
        int numLegs = orderedStores.size() + 1; // stores + destination
        double avgLegDistance = totalDistanceMeters / numLegs;
        double avgLegDuration = totalDurationSeconds / numLegs;
        
        for (int i = 0; i < numLegs; i++) {
            legDistances.add(avgLegDistance);
            legDurations.add(avgLegDuration);
        }

        Long clienteId = compra.getCliente().getClienteId();
        List<RutaWaypointDTO> waypointDTOs = buildWaypointDTOs(
                orderedStores,
                legDistances,
                legDurations,
                clienteCoordinate,
                clienteId);

        double simulatedDuration = scaleDurationForDemo(totalDistanceMeters);

        RutaDTO.RutaMetrics metrics = RutaDTO.RutaMetrics.builder()
                .totalDistanceMeters(totalDistanceMeters)
                .totalDurationSeconds(totalDurationSeconds)
                .osrmDurationSeconds(totalDurationSeconds)
                .simulatedDurationSeconds(simulatedDuration)
                .legDistancesMeters(legDistances)
                .legDurationsSeconds(legDurations)
                .routeGeometry(geometry)
                .build();

        RutaDTO.RutaPerformance performance = RutaDTO.RutaPerformance.builder()
                .build();

        return RutaDTO.builder()
                .routeId(routeId)
                .compraId(compra.getCompraId())
                .clienteId(compra.getCliente().getClienteId())
                .waypoints(waypointDTOs)
                .metrics(metrics)
                .performance(performance)
                .createdAt(now)
                .build();
    }

    /**
     * Extrae el orden de tiendas desde una ruta rankeada de AmazinRouter
     */
    private List<StoreWaypoint> extractOrderedStoresFromRankedRoute(
            List<StoreWaypoint> storeWaypoints,
            RankedRutaDTO rankedRoute) {

        if (rankedRoute.getWaypoints() == null || rankedRoute.getWaypoints().isEmpty()) {
            log.warn("Ruta rankeada no tiene waypoints, usando orden original");
            return storeWaypoints;
        }

        // Crear un mapa de negocioId -> StoreWaypoint para búsqueda rápida
        Map<Long, StoreWaypoint> storeMap = storeWaypoints.stream()
                .collect(Collectors.toMap(
                        StoreWaypoint::negocioId,
                        store -> store,
                        (existing, replacement) -> existing
                ));

        // Extraer waypoints en el orden de la ruta rankeada
        List<StoreWaypoint> orderedStores = new ArrayList<>();
        for (Map<String, Object> waypoint : rankedRoute.getWaypoints()) {
            Object negocioIdObj = waypoint.get("negocioId");
            if (negocioIdObj != null) {
                Long negocioId = negocioIdObj instanceof Number
                        ? ((Number) negocioIdObj).longValue()
                        : Long.parseLong(negocioIdObj.toString());
                
                StoreWaypoint store = storeMap.get(negocioId);
                if (store != null && !orderedStores.contains(store)) {
                    orderedStores.add(store);
                }
            }
        }

        // Si no se encontraron todas las tiendas, agregar las faltantes al final
        for (StoreWaypoint store : storeWaypoints) {
            if (!orderedStores.contains(store)) {
                orderedStores.add(store);
            }
        }

        return orderedStores;
    }

    private List<RutaWaypointDTO> buildWaypointDTOs(
            List<StoreWaypoint> orderedStores,
            List<Double> legDistances,
            List<Double> legDurations,
            Coordinate clienteCoordinate,
            Long clienteId) {

        List<RutaWaypointDTO> waypointDTOs = new ArrayList<>();
        double cumulativeDistance = 0d;
        double cumulativeDuration = 0d;

        for (int i = 0; i < orderedStores.size(); i++) {
            StoreWaypoint store = orderedStores.get(i);
            if (i > 0) {
                cumulativeDistance += legDistances.get(i - 1);
                cumulativeDuration += legDurations.get(i - 1);
            }
            waypointDTOs.add(RutaWaypointDTO.builder()
                    .sequence(i)
                    .type("store")
                    .negocioId(store.negocioId())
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

        waypointDTOs.add(RutaWaypointDTO.builder()
                .sequence(orderedStores.size())
                .type("destination")
                .clienteId(clienteId)
                .lat(clienteCoordinate.lat())
                .lon(clienteCoordinate.lon())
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


    private List<StoreWaypoint> aggregateStoreWaypoints(List<CompraItemEntity> compraItems) {
        Map<Long, StoreWaypoint> storeMap = new LinkedHashMap<>();

        for (CompraItemEntity item : compraItems) {
            NegocioEntity negocio = item.getNegocio();
            if (negocio == null || negocio.getLocalizacion() == null) {
                continue;
            }

            Coordinate coord = toCoordinate(negocio.getLocalizacion(), "negocio " + negocio.getNegocioId());
            storeMap.compute(negocio.getNegocioId(), (id, existing) -> {
                int items = item.getCantidad() != null ? item.getCantidad() : 1;
                if (existing == null) {
                    return new StoreWaypoint(
                            negocio.getNegocioId(),
                            negocio.getNombre(),
                            coord.lat(),
                            coord.lon(),
                            items
                    );
                } else {
                    return new StoreWaypoint(
                            existing.negocioId(),
                            existing.nombre(),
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

    private Coordinate toCoordinate(LocalizacionEntity localizacion, String owner) {
        BigDecimal lat = localizacion.getLatitud();
        BigDecimal lon = localizacion.getLongitud();
        if (lat == null || lon == null) {
            throw new IllegalStateException("Latitud/longitud faltantes para " + owner);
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
            throw new IllegalStateException("Error al consultar OSRM: " + (response != null ? response.message() : "sin respuesta"));
        }
        return response;
    }


    private String buildFeaturesPayload(RutaDTO dto) {
        Map<String, Object> payload = new HashMap<>();
        payload.put("route_id", dto.getRouteId().toString());
        payload.put("timestamp", dto.getCreatedAt() != null ? dto.getCreatedAt().toString() : LocalDateTime.now().toString());
        payload.put("compra_id", dto.getCompraId());

        List<Map<String, Object>> waypointPayload = dto.getWaypoints().stream()
                .map(wp -> {
                    Map<String, Object> map = new HashMap<>();
                    map.put("sequence", wp.getSequence());
                    map.put("type", wp.getType());
                    map.put("negocio_id", wp.getNegocioId());
                    map.put("cliente_id", wp.getClienteId());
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

    private Optional<RutaDTO> deserializeRoute(String payloadJson) {
        if (payloadJson == null) {
            return Optional.empty();
        }
        try {
            return Optional.of(objectMapper.readValue(payloadJson, RutaDTO.class));
        } catch (JsonProcessingException e) {
            log.error("No se pudo deserializar la ruta almacenada", e);
            return Optional.empty();
        }
    }

    private String serialize(RutaDTO dto) {
        try {
            return objectMapper.writeValueAsString(dto);
        } catch (JsonProcessingException e) {
            throw new IllegalStateException("No se pudo serializar la ruta", e);
        }
    }

    private record Coordinate(double lat, double lon) {}

    private record StoreWaypoint(Long negocioId, String nombre, double lat, double lon, int itemsCount) {}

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

