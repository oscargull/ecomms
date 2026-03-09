package com.cursoserbatic.proyecto.locallyapp.delivery.service;

import com.cursoserbatic.proyecto.locallyapp.common.redis.RedisService;
import com.cursoserbatic.proyecto.locallyapp.delivery.dto.DeliveryDTO;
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
import org.springframework.stereotype.Service;

import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Set;
import java.util.concurrent.TimeUnit;

// servicio para gestionar entregas en Redis con actualizaciones en tiempo real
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

    private static final String ACTIVE_DELIVERIES_KEY = "active:deliveries";
    private static final String DELIVERY_PREFIX = "delivery:";

    /**
     * Inicia una nueva entrega y la almacena en Redis
     */
    public void iniciarEntrega(DeliveryDTO request) {
        String deliveryId = request.getDeliveryId();
        log.info("🚚 [RedisDeliveries] Iniciando entrega en Redis - deliveryId: {}, compraId: {}, clienteId: {}", 
                deliveryId, request.getCompraId(), request.getClienteId());
        
        DeliveryDTO status = DeliveryDTO.builder()
                .deliveryId(deliveryId)
                .driverId(request.getDriverId())
                .status("ACTIVE")
                .startTime(LocalDateTime.now())
                .lastUpdated(LocalDateTime.now())
                .compraId(request.getCompraId())
                .clienteId(request.getClienteId())
                .route(request.getRoute()) // Incluir la ruta completa
                .build();

        // almacenar entrega con TTL (8 horas)
        try {
            redisService.establecerValorConTTL(DELIVERY_PREFIX + deliveryId, status, 8, TimeUnit.HOURS);
            log.info("🚚 [RedisDeliveries] ✓ Entrega almacenada en Redis - clave: {}", DELIVERY_PREFIX + deliveryId);

            // agregar a conjunto de entregas activas
            redisService.agregarASet(ACTIVE_DELIVERIES_KEY, deliveryId);
            log.info("🚚 [RedisDeliveries] ✓ Entrega agregada al conjunto de entregas activas - deliveryId: {}", deliveryId);

            // publicar actualización en tiempo real
            publishUpdate("DELIVERY_STARTED", status);
            log.info("🚚 [RedisDeliveries] ✓ Entrega iniciada exitosamente - deliveryId: {}, compraId: {}, clienteId: {}. " +
                    "Evento DELIVERY_STARTED publicado en Redis Pub/Sub.", deliveryId, request.getCompraId(), request.getClienteId());
        } catch (Exception e) {
            log.error("🚚 [RedisDeliveries] ✗ Error al almacenar entrega en Redis - deliveryId: {}, compraId: {}", 
                    deliveryId, request.getCompraId(), e);
            throw e;
        }
    }

    // actualiza el estado de una entrega
    public void actualizarEstadoEntrega(String deliveryId, String status) {
        DeliveryDTO delivery = obtenerEntrega(deliveryId);
        if (delivery != null) {
            delivery.setStatus(status);
            delivery.setLastUpdated(LocalDateTime.now());

            redisService.establecerValorConTTL(DELIVERY_PREFIX + deliveryId, delivery, 8, TimeUnit.HOURS);

            publishUpdate("STATUS_UPDATED", delivery);
            log.info("Estado de entrega actualizado: {} -> {}", deliveryId, status);
        } else {
            log.warn("No se encontró la entrega para actualizar: {}", deliveryId);
        }
    }


    // completa una entrega y la elimina de Redis
    public void completarEntrega(String deliveryId) {
        log.info("🚚 [RedisDeliveries] Intentando completar entrega - deliveryId: {}", deliveryId);
        DeliveryDTO delivery = obtenerEntrega(deliveryId);
        if (delivery != null) {
            log.info("🚚 [RedisDeliveries] Entrega encontrada - deliveryId: {}, compraId: {}, clienteId: {}", 
                    deliveryId, delivery.getCompraId(), delivery.getClienteId());
            
            // importante: publicar el evento ANTES de eliminar la entrega para que los clientes puedan recibir la notificación
            publishUpdate("DELIVERY_COMPLETED", delivery);
            log.info("🚚 [RedisDeliveries] ✓ Evento DELIVERY_COMPLETED publicado - deliveryId: {}, compraId: {}, clienteId: {}", 
                    deliveryId, delivery.getCompraId(), delivery.getClienteId());

            // remover de conjunto de entregas activas
            redisService.removerDeSet(ACTIVE_DELIVERIES_KEY, deliveryId);
            log.info("🚚 [RedisDeliveries] ✓ Entrega removida del conjunto de entregas activas - deliveryId: {}", deliveryId);

            // eliminar datos de la entrega
            redisService.eliminarClave(DELIVERY_PREFIX + deliveryId);
            log.info("🚚 [RedisDeliveries] ✓ Datos de entrega eliminados de Redis - deliveryId: {}", deliveryId);
        } else {
            log.warn("🚚 [RedisDeliveries] ⚠️ No se encontró la entrega para completar - deliveryId: {}", deliveryId);
            log.debug("🚚 [RedisDeliveries] Buscando entregas activas para verificar...");
            Set<Object> activeIds = redisService.obtenerMiembrosSet(ACTIVE_DELIVERIES_KEY);
            if (activeIds != null && !activeIds.isEmpty()) {
                log.info("🚚 [RedisDeliveries] Entregas activas encontradas: {}", activeIds);
            }
        }
    }

    // obtiene todas las entregas activas
    public List<DeliveryDTO> obtenerEntregasActivas() {
        Set<Object> deliveryIds = redisService.obtenerMiembrosSet(ACTIVE_DELIVERIES_KEY);

        if (deliveryIds == null || deliveryIds.isEmpty()) {
            log.debug("🚚 [RedisDeliveries] No hay entregas activas en el conjunto");
            return Collections.emptyList();
        }

        log.info("🚚 [RedisDeliveries] Obteniendo {} entregas activas desde Redis", deliveryIds.size());
        List<DeliveryDTO> deliveries = new ArrayList<>();
        List<String> orphanedIds = new ArrayList<>();
        
        for (Object id : deliveryIds) {
            String deliveryId = (String) id;
            DeliveryDTO delivery = obtenerEntrega(deliveryId);
            if (delivery != null) {
                // verificar que el status sea ACTIVE
                if ("ACTIVE".equals(delivery.getStatus())) {
                    deliveries.add(delivery);
                    log.debug("🚚 [RedisDeliveries] Entrega activa encontrada - deliveryId: {}, compraId: {}, clienteId: {}", 
                            deliveryId, delivery.getCompraId(), delivery.getClienteId());
                } else {
                    log.warn("🚚 [RedisDeliveries] ⚠️ Entrega en conjunto activo pero con status {} - deliveryId: {}, compraId: {}", 
                            delivery.getStatus(), deliveryId, delivery.getCompraId());
                    orphanedIds.add(deliveryId);
                }
            } else {
                log.warn("🚚 [RedisDeliveries] ⚠️ Entrega en conjunto activo pero no encontrada en Redis - deliveryId: {}", deliveryId);
                orphanedIds.add(deliveryId);
            }
        }
        
        // limpiar entregas huérfanas del conjunto
        if (!orphanedIds.isEmpty()) {
            log.info("🚚 [RedisDeliveries] Limpiando {} entregas huérfanas del conjunto activo", orphanedIds.size());
            for (String orphanId : orphanedIds) {
                redisService.removerDeSet(ACTIVE_DELIVERIES_KEY, orphanId);
            }
        }

        log.info("🚚 [RedisDeliveries] ✓ {} entregas activas válidas obtenidas", deliveries.size());
        return deliveries;
    }

    // obtiene una entrega por su ID
    public DeliveryDTO obtenerEntrega(String deliveryId) {
        try {
            Object value = redisService.obtenerValor(DELIVERY_PREFIX + deliveryId);
            
            if (value == null) {
                return null;
            }
            
            return deserializarDeliveryDTO(value);
        } catch (Exception e) {
            log.error("🚚 [RedisDeliveries] ✗ Error al obtener entrega {} desde Redis", deliveryId, e);
            return null;
        }
    }

    // método helper para deserializar DeliveryDTO desde diferentes formatos
    private DeliveryDTO deserializarDeliveryDTO(Object value) {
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
            log.warn("Error al convertir objeto a DeliveryDTO: {}", e.getMessage());
            return null;
        }
    }

    // busca una entrega activa por compraId
    public DeliveryDTO findDeliveryByCompraId(Long compraId) {
        if (compraId == null) {
            return null;
        }
        
        try {
            List<DeliveryDTO> activeDeliveries = obtenerEntregasActivas();
            for (DeliveryDTO delivery : activeDeliveries) {
                if (compraId.equals(delivery.getCompraId())) {
                    log.debug("🚚 [RedisDeliveries] Entrega encontrada para compraId {} - deliveryId: {}", compraId, delivery.getDeliveryId());
                    return delivery;
                }
            }
            log.debug("🚚 [RedisDeliveries] No se encontró entrega activa para compraId {}", compraId);
            return null;
        } catch (Exception e) {
            log.error("🚚 [RedisDeliveries] ✗ Error al buscar entrega por compraId {}", compraId, e);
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
                    .compraId(delivery.getCompraId())
                    .clienteId(delivery.getClienteId())
                    .route(delivery.getRoute())
                    .eventType(eventType)
                    .build();
            
            String topic = deliveryTopic.getTopic();
            log.info("🚚 [RedisDeliveries] 📤 Publicando en Redis Pub/Sub - eventType: {}, deliveryId: {}, compraId: {}, clienteId: {}, topic: {}", 
                    eventType, delivery.getDeliveryId(), delivery.getCompraId(), delivery.getClienteId(), topic);
            
            redisService.publicarEnTopic(deliveryTopic, update);
            
            log.info("🚚 [RedisDeliveries] ✓ Mensaje publicado en Redis Pub/Sub - eventType: {}, deliveryId: {}, topic: {}", 
                    eventType, delivery.getDeliveryId(), topic);
        } catch (Exception e) {
            log.error("🚚 [RedisDeliveries] ✗ Error al publicar en Redis Pub/Sub - eventType: {}, deliveryId: {}", 
                    eventType, delivery.getDeliveryId(), e);
            throw e;
        }
    }

    // inicializa la suscripción a eventos Redis y los reenvía por WebSocket
    @PostConstruct
    public void suscribirseAEventosEntrega() {
        try {
            redisContainer.addMessageListener(new MessageListener() {
                @Override
                public void onMessage(Message message, byte[] pattern) {
                    try {
                        String channel = new String(message.getChannel(), StandardCharsets.UTF_8);
                        byte[] bodyBytes = message.getBody();
                        
                        log.debug("🚚 [WebSocket] Mensaje recibido de Redis - canal: {}, tamaño: {} bytes", channel, bodyBytes.length);
                        
                        // deserializar el mensaje
                        DeliveryDTO update = null;
                        try {
                            Object deserialized = jsonRedisSerializer.deserialize(bodyBytes);
                            
                            if (deserialized == null) {
                                log.warn("🚚 [WebSocket] Deserialización retornó null");
                                return;
                            }
                            
                            update = deserializarDeliveryDTO(deserialized);
                            
                            if (update == null) {
                                // intentar deserializar como JSON string directamente
                                String jsonString = new String(bodyBytes, StandardCharsets.UTF_8);
                                update = objectMapper.readValue(jsonString, DeliveryDTO.class);
                            }
                        } catch (Exception e) {
                            log.error("🚚 [WebSocket] Error al deserializar mensaje: {}", e.getMessage());
                            return;
                        }
                        
                        if (update == null || update.getEventType() == null || update.getDeliveryId() == null) {
                            log.warn("🚚 [WebSocket] Mensaje de entrega incompleto");
                            return;
                        }
                        
                        // enviar a todos los clientes suscritos a entregas
                        messagingTemplate.convertAndSend("/topic/deliveries", update);
                        log.debug("🚚 [WebSocket] Actualización enviada a /topic/deliveries - eventType: {}, deliveryId: {}", 
                                update.getEventType(), update.getDeliveryId());
                    } catch (Exception e) {
                        log.error("🚚 [WebSocket] Error al procesar mensaje Redis", e);
                    }
                }
            }, deliveryTopic);

            log.info("🚚 [WebSocket] Suscripción a eventos Redis de entregas iniciada - topic: {}", deliveryTopic.getTopic());
        } catch (Exception e) {
            log.error("🚚 [WebSocket] Error al suscribirse a eventos Redis de entregas", e);
        }
    }
}

