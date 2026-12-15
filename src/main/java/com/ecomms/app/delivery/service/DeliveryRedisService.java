package com.ecomms.app.delivery.service;

import com.ecomms.app.common.redis.RedisService;
import com.ecomms.app.delivery.dto.DeliveryDTO;
import com.ecomms.app.delivery.dto.RouteDTO;
import com.ecomms.app.transaction.purchase.model.PurchaseEntity;
import com.ecomms.app.transaction.purchase.repository.PurchaseRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.annotation.PostConstruct;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.data.redis.connection.Message;
import org.springframework.data.redis.connection.MessageListener;
import org.springframework.data.redis.listener.ChannelTopic;
import org.springframework.data.redis.listener.RedisMessageListenerContainer;
import org.springframework.data.redis.serializer.GenericJackson2JsonRedisSerializer;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Set;
import java.util.concurrent.TimeUnit;

// service para gestionar deliveries en Redis con updatees en time real
// también escucha eventos Redis y los reenvía por WebSocket
@Service
@RequiredArgsConstructor
@Slf4j
public class DeliveryRedisService {

    private final RedisService redisService;
    private final ChannelTopic deliveryTopic;
    @Qualifier("redisObjectMapper")
    private final ObjectMapper objectMapper;
    private final RedisMessageListenerContainer redisContainer;
    private final SimpMessagingTemplate messagingTemplate;
    private final GenericJackson2JsonRedisSerializer jsonRedisSerializer;
    private final DeliveryVisibility visibility;
    private final PurchaseRepository purchaseRepository;

    // STOMP destinations: admins get the full feed, guests the anonymized one,
    // each participant gets their own deliveries on /user/queue/deliveries
    public static final String ADMIN_TOPIC = "/topic/admin/deliveries";
    public static final String PUBLIC_TOPIC = "/topic/deliveries.public";
    public static final String USER_QUEUE = "/queue/deliveries";
    private static final double FALLBACK_DURATION_SECONDS = 45;

    private static final String ACTIVE_DELIVERIES_KEY = "active:deliveries";
    private static final String DELIVERY_PREFIX = "delivery:";

    /**
     * Inicia una nueva delivery y la almacena en Redis
     */
    public void startDelivery(DeliveryDTO request) {
        String deliveryId = request.getDeliveryId();
        log.info("🚚 [RedisDeliveries] Iniciando delivery en Redis - deliveryId: {}, purchaseId: {}, customerId: {}", 
                deliveryId, request.getPurchaseId(), request.getCustomerId());
        
        DeliveryDTO status = DeliveryDTO.builder()
                .deliveryId(deliveryId)
                .driverId(request.getDriverId())
                .status("ACTIVE")
                .startTime(LocalDateTime.now())
                .lastUpdated(LocalDateTime.now())
                .purchaseId(request.getPurchaseId())
                .customerId(request.getCustomerId())
                .route(request.getRoute()) // Include la route completa
                .build();

        // almacenar delivery con TTL (8 horas)
        try {
            redisService.establecerValorConTTL(DELIVERY_PREFIX + deliveryId, status, 8, TimeUnit.HOURS);
            log.info("🚚 [RedisDeliveries] ✓ Delivery almacenada en Redis - clave: {}", DELIVERY_PREFIX + deliveryId);

            // add a conjunto de deliveries activas
            redisService.addASet(ACTIVE_DELIVERIES_KEY, deliveryId);
            log.info("🚚 [RedisDeliveries] ✓ Delivery agregada al conjunto de deliveries activas - deliveryId: {}", deliveryId);

            // publish actualización en time real
            publishUpdate("DELIVERY_STARTED", status);
            log.info("🚚 [RedisDeliveries] ✓ Delivery iniciada successfully - deliveryId: {}, purchaseId: {}, customerId: {}. " +
                    "Evento DELIVERY_STARTED publicado en Redis Pub/Sub.", deliveryId, request.getPurchaseId(), request.getCustomerId());
        } catch (Exception e) {
            log.error("🚚 [RedisDeliveries] ✗ Failed to almacenar delivery en Redis - deliveryId: {}, purchaseId: {}", 
                    deliveryId, request.getPurchaseId(), e);
            throw e;
        }
    }

    // actualiza el status de una delivery
    public void updateDeliveryStatus(String deliveryId, String status) {
        DeliveryDTO delivery = getDelivery(deliveryId);
        if (delivery != null) {
            delivery.setStatus(status);
            delivery.setLastUpdated(LocalDateTime.now());

            redisService.establecerValorConTTL(DELIVERY_PREFIX + deliveryId, delivery, 8, TimeUnit.HOURS);

            publishUpdate("STATUS_UPDATED", delivery);
            log.info("Status de delivery updated: {} -> {}", deliveryId, status);
        } else {
            log.warn("No se encontró la delivery para update: {}", deliveryId);
        }
    }


    // completa una delivery y la elimina de Redis
    public void completeDelivery(String deliveryId) {
        log.info("🚚 [RedisDeliveries] Intentando complete delivery - deliveryId: {}", deliveryId);
        DeliveryDTO delivery = getDelivery(deliveryId);
        if (delivery != null) {
            log.info("🚚 [RedisDeliveries] Delivery encontrada - deliveryId: {}, purchaseId: {}, customerId: {}", 
                    deliveryId, delivery.getPurchaseId(), delivery.getCustomerId());
            
            // importante: publish el evento ANTES de delete la delivery para que los customers puedan receive la notificación
            publishUpdate("DELIVERY_COMPLETED", delivery);
            log.info("🚚 [RedisDeliveries] ✓ Evento DELIVERY_COMPLETED publicado - deliveryId: {}, purchaseId: {}, customerId: {}", 
                    deliveryId, delivery.getPurchaseId(), delivery.getCustomerId());

            // remover de conjunto de deliveries activas
            redisService.removerDeSet(ACTIVE_DELIVERIES_KEY, deliveryId);
            log.info("🚚 [RedisDeliveries] ✓ Delivery removida del conjunto de deliveries activas - deliveryId: {}", deliveryId);

            // delete datos de la delivery
            redisService.deleteClave(DELIVERY_PREFIX + deliveryId);
            log.info("🚚 [RedisDeliveries] ✓ Datos de delivery deleteds de Redis - deliveryId: {}", deliveryId);
        } else {
            log.warn("🚚 [RedisDeliveries] ⚠️ No se encontró la delivery para complete - deliveryId: {}", deliveryId);
            log.debug("🚚 [RedisDeliveries] Buscando deliveries activas para verify...");
            Set<Object> activeIds = redisService.getMiembrosSet(ACTIVE_DELIVERIES_KEY);
            if (activeIds != null && !activeIds.isEmpty()) {
                log.info("🚚 [RedisDeliveries] Deliveries activas encontradas: {}", activeIds);
            }
        }
    }

    // gets all las deliveries activas
    public List<DeliveryDTO> getActiveDeliveries() {
        Set<Object> deliveryIds = redisService.getMiembrosSet(ACTIVE_DELIVERIES_KEY);

        if (deliveryIds == null || deliveryIds.isEmpty()) {
            log.debug("🚚 [RedisDeliveries] No hay deliveries activas en el conjunto");
            return Collections.emptyList();
        }

        log.debug("🚚 [RedisDeliveries] Obteniendo {} deliveries activas desde Redis", deliveryIds.size());
        List<DeliveryDTO> deliveries = new ArrayList<>();
        List<String> orphanedIds = new ArrayList<>();
        
        for (Object id : deliveryIds) {
            String deliveryId = (String) id;
            DeliveryDTO delivery = getDelivery(deliveryId);
            if (delivery != null) {
                // verify que el status sea ACTIVE
                if ("ACTIVE".equals(delivery.getStatus())) {
                    deliveries.add(delivery);
                    log.debug("🚚 [RedisDeliveries] Delivery activa encontrada - deliveryId: {}, purchaseId: {}, customerId: {}", 
                            deliveryId, delivery.getPurchaseId(), delivery.getCustomerId());
                } else {
                    log.warn("🚚 [RedisDeliveries] ⚠️ Delivery en conjunto active pero con status {} - deliveryId: {}, purchaseId: {}", 
                            delivery.getStatus(), deliveryId, delivery.getPurchaseId());
                    orphanedIds.add(deliveryId);
                }
            } else {
                log.warn("🚚 [RedisDeliveries] ⚠️ Delivery en conjunto active pero no encontrada en Redis - deliveryId: {}", deliveryId);
                orphanedIds.add(deliveryId);
            }
        }
        
        // limpiar deliveries huérfanas del conjunto
        if (!orphanedIds.isEmpty()) {
            log.info("🚚 [RedisDeliveries] Limpiando {} deliveries huérfanas del conjunto active", orphanedIds.size());
            for (String orphanId : orphanedIds) {
                redisService.removerDeSet(ACTIVE_DELIVERIES_KEY, orphanId);
            }
        }

        log.debug("🚚 [RedisDeliveries] ✓ {} deliveries activas válidas retrieved", deliveries.size());
        return deliveries;
    }

    // Completes deliveries whose simulated travel time has run out and marks the purchase delivered.
    @Scheduled(fixedDelay = 5000)
    public void completeExpiredDeliveries() {
        LocalDateTime now = LocalDateTime.now();
        for (DeliveryDTO delivery : getActiveDeliveries()) {
            if (delivery.getStartTime() == null) continue;
            long durationMs = (long) (durationSeconds(delivery.getRoute()) * 1000);
            if (delivery.getStartTime().plus(Duration.ofMillis(durationMs)).isAfter(now)) continue;
            completeDelivery(delivery.getDeliveryId());
            if (delivery.getPurchaseId() != null) {
                purchaseRepository.findById(delivery.getPurchaseId()).ifPresent(purchase -> {
                    purchase.setStatus(PurchaseEntity.PurchaseStatus.DELIVERED);
                    purchaseRepository.save(purchase);
                });
            }
        }
    }

    // same fallback order as the map animation: simulated, then real, then 45s
    static double durationSeconds(RouteDTO route) {
        if (route == null || route.getMetrics() == null) return FALLBACK_DURATION_SECONDS;
        RouteDTO.RouteMetrics m = route.getMetrics();
        if (m.getSimulatedDurationSeconds() > 0) return m.getSimulatedDurationSeconds();
        if (m.getTotalDurationSeconds() > 0) return m.getTotalDurationSeconds();
        return FALLBACK_DURATION_SECONDS;
    }

    // gets una delivery por su ID
    public DeliveryDTO getDelivery(String deliveryId) {
        try {
            Object value = redisService.getValor(DELIVERY_PREFIX + deliveryId);
            
            if (value == null) {
                return null;
            }
            
            return deserializeDeliveryDTO(value);
        } catch (Exception e) {
            log.error("🚚 [RedisDeliveries] ✗ Failed to get delivery {} desde Redis", deliveryId, e);
            return null;
        }
    }

    // método helper para deserialize DeliveryDTO desde diferentes formatos
    private DeliveryDTO deserializeDeliveryDTO(Object value) {
        if (value == null) {
            return null;
        }
        
        // si ya es DeliveryDTO, retornarlo directamente
        if (value instanceof DeliveryDTO) {
            return (DeliveryDTO) value;
        }
        
        // si es un Map (LinkedHashMap), convertirlo usando ObjectMapper
        try {
            return objectMapper.convertValue(value, DeliveryDTO.class);
        } catch (Exception e) {
            log.warn("Failed to convertir objeto a DeliveryDTO: {}", e.getMessage());
            return null;
        }
    }

    // busca una delivery activa por purchaseId
    public DeliveryDTO findDeliveryByPurchaseId(Long purchaseId) {
        if (purchaseId == null) {
            return null;
        }
        
        try {
            List<DeliveryDTO> activeDeliveries = getActiveDeliveries();
            for (DeliveryDTO delivery : activeDeliveries) {
                if (purchaseId.equals(delivery.getPurchaseId())) {
                    log.debug("🚚 [RedisDeliveries] Delivery encontrada para purchaseId {} - deliveryId: {}", purchaseId, delivery.getDeliveryId());
                    return delivery;
                }
            }
            log.debug("🚚 [RedisDeliveries] No se encontró delivery activa para purchaseId {}", purchaseId);
            return null;
        } catch (Exception e) {
            log.error("🚚 [RedisDeliveries] ✗ Failed to search delivery por purchaseId {}", purchaseId, e);
            return null;
        }
    }

    // publica una actualización a través de Redis Pub/Sub
    private void publishUpdate(String eventType, DeliveryDTO delivery) {
        try {
            DeliveryDTO update = DeliveryDTO.builder()
                    .deliveryId(delivery.getDeliveryId())
                    .driverId(delivery.getDriverId())
                    .status(delivery.getStatus())
                    .startTime(delivery.getStartTime())
                    .lastUpdated(delivery.getLastUpdated())
                    .purchaseId(delivery.getPurchaseId())
                    .customerId(delivery.getCustomerId())
                    .route(delivery.getRoute())
                    .eventType(eventType)
                    .build();
            
            String topic = deliveryTopic.getTopic();
            log.info("🚚 [RedisDeliveries] 📤 Publicando en Redis Pub/Sub - eventType: {}, deliveryId: {}, purchaseId: {}, customerId: {}, topic: {}", 
                    eventType, delivery.getDeliveryId(), delivery.getPurchaseId(), delivery.getCustomerId(), topic);
            
            redisService.publishEnTopic(deliveryTopic, update);
            
            log.info("🚚 [RedisDeliveries] ✓ Message publicado en Redis Pub/Sub - eventType: {}, deliveryId: {}, topic: {}", 
                    eventType, delivery.getDeliveryId(), topic);
        } catch (Exception e) {
            log.error("🚚 [RedisDeliveries] ✗ Failed to publish en Redis Pub/Sub - eventType: {}, deliveryId: {}", 
                    eventType, delivery.getDeliveryId(), e);
            throw e;
        }
    }

    // inicializa la suscripción a eventos Redis y los reenvía por WebSocket
    @PostConstruct
    public void subscribeAEventosDelivery() {
        try {
            redisContainer.addMessageListener(new MessageListener() {
                @Override
                public void onMessage(Message message, byte[] pattern) {
                    try {
                        String channel = new String(message.getChannel(), StandardCharsets.UTF_8);
                        byte[] bodyBytes = message.getBody();
                        
                        log.debug("🚚 [WebSocket] Message received de Redis - canal: {}, tamaño: {} bytes", channel, bodyBytes.length);
                        
                        // deserialize el message
                        DeliveryDTO update = null;
                        try {
                            Object deserialized = jsonRedisSerializer.deserialize(bodyBytes);
                            
                            if (deserialized == null) {
                                log.warn("🚚 [WebSocket] Deserialización retornó null");
                                return;
                            }
                            
                            update = deserializeDeliveryDTO(deserialized);
                            
                            if (update == null) {
                                // intentar deserialize como JSON string directamente
                                String jsonString = new String(bodyBytes, StandardCharsets.UTF_8);
                                update = objectMapper.readValue(jsonString, DeliveryDTO.class);
                            }
                        } catch (Exception e) {
                            log.error("🚚 [WebSocket] Failed to deserialize message: {}", e.getMessage());
                            return;
                        }
                        
                        if (update == null || update.getEventType() == null || update.getDeliveryId() == null) {
                            log.warn("🚚 [WebSocket] Message de delivery incompleto");
                            return;
                        }
                        
                        messagingTemplate.convertAndSend(ADMIN_TOPIC, update);
                        messagingTemplate.convertAndSend(PUBLIC_TOPIC, visibility.anonymize(update));
                        for (String username : visibility.participants(update)) {
                            messagingTemplate.convertAndSendToUser(username, USER_QUEUE, update);
                        }
                        log.debug("🚚 [WebSocket] Actualización enviada a /topic/deliveries - eventType: {}, deliveryId: {}", 
                                update.getEventType(), update.getDeliveryId());
                    } catch (Exception e) {
                        log.error("🚚 [WebSocket] Failed to process message Redis", e);
                    }
                }
            }, deliveryTopic);

            log.info("🚚 [WebSocket] Suscripción a eventos Redis de deliveries iniciada - topic: {}", deliveryTopic.getTopic());
        } catch (Exception e) {
            log.error("🚚 [WebSocket] Failed to subscribe a eventos Redis de deliveries", e);
        }
    }
}

