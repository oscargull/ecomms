package com.cursoserbatic.proyecto.locallyapp.delivery.controller;

import com.cursoserbatic.proyecto.locallyapp.delivery.dto.DeliveryDTO;
import com.cursoserbatic.proyecto.locallyapp.delivery.service.DeliveryRedisService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.SendTo;
import org.springframework.stereotype.Controller;

import java.util.List;

/**
 * Controlador WebSocket para suscripciones y mensajes de entregas
 * Permite a los clientes suscribirse y recibir actualizaciones en tiempo real
 */
@Controller
@RequiredArgsConstructor
@Slf4j
public class DeliveryWebSocketController {

    private final DeliveryRedisService deliveryService;

    /**
     * Maneja la suscripción de clientes a actualizaciones de entregas
     * Retorna la lista inicial de entregas activas
     * @return Lista de entregas activas
     */
    @MessageMapping("/deliveries.subscribe")
    @SendTo("/topic/deliveries")
    public List<DeliveryDTO> suscribirse() {
        log.debug("Cliente suscrito a entregas activas");
        return deliveryService.obtenerEntregasActivas();
    }
}

