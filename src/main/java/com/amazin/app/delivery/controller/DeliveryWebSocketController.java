package com.amazin.app.delivery.controller;

import com.amazin.app.delivery.dto.DeliveryDTO;
import com.amazin.app.delivery.service.DeliveryRedisService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.SendTo;
import org.springframework.stereotype.Controller;

import java.util.List;

/**
 * Controller WebSocket para suscripciones y messages de deliveries
 * Permite a los customers subscribe y receive updatees en time real
 */
@Controller
@RequiredArgsConstructor
@Slf4j
public class DeliveryWebSocketController {

    private final DeliveryRedisService deliveryService;

    /**
     * Maneja la suscripción de customers a updatees de deliveries
     * Retorna la lista inicial de deliveries activas
     * @return Lista de deliveries activas
     */
    @MessageMapping("/deliveries.subscribe")
    @SendTo("/topic/deliveries")
    public List<DeliveryDTO> subscribe() {
        log.debug("Customer suscrito a deliveries activas");
        return deliveryService.getActiveDeliveries();
    }
}

