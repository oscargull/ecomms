package com.ecomms.app.transaction.order.controller;

import com.ecomms.app.transaction.order.model.OrderEntity;
import com.ecomms.app.transaction.order.repository.OrderRepository;
import com.ecomms.app.transaction.order.service.OrderService;
import com.ecomms.app.common.security.BusinessOwnershipGuard;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController("orderDeliveryController")
@RequestMapping("/api/orders/delivery")
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
public class OrderDeliveryController {
    
    @Autowired
    private OrderService orderService;
    
    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private BusinessOwnershipGuard ownershipGuard;
    
    @PostMapping("/{orderId}/start")
    public ResponseEntity<?> startDelivery(@PathVariable Long orderId) {
        try {
            ownershipGuard.requireOrderOwner(orderId);
            OrderEntity order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found"));
            
            // verify si la delivery ya está en progreso o completada
            if (order.getDeliveryStatus() == OrderEntity.DeliveryStatus.IN_PROGRESS) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of(
                        "success", false,
                        "message", "Delivery ya en progreso"
                    ));
            }
            
            if (order.getDeliveryStatus() == OrderEntity.DeliveryStatus.DELIVERED) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of(
                        "success", false,
                        "message", "Delivery ya completada"
                    ));
            }
            
            // start simulación de delivery asíncrona
            orderService.simulateDelivery(orderId);
            
            return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Simulación de delivery iniciada",
                "orderId", orderId,
                "estimatedTime", order.getEstimatedDeliveryTime() != null ? order.getEstimatedDeliveryTime() : 40
            ));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of(
                    "success", false,
                    "error", "Failed to start delivery",
                    "message", e.getMessage()
                ));
        }
    }
    
    @GetMapping("/{orderId}/status")
    public ResponseEntity<?> getDeliveryStatus(@PathVariable Long orderId) {
        try {
            ownershipGuard.requireOrderOwner(orderId);
            OrderEntity order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found"));
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("orderId", orderId);
            response.put("status", order.getDeliveryStatus() != null ? order.getDeliveryStatus().toString() : "PENDING");
            response.put("estimatedTime", order.getEstimatedDeliveryTime());
            response.put("actualTime", order.getActualDeliveryTime());
            
            if (order.getSupplier() != null && order.getSupplier().getEffectivenessIndex() != null) {
                response.put("efficiencyIndex", order.getSupplier().getEffectivenessIndex());
            }
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(Map.of(
                    "success", false,
                    "error", "Order not found",
                    "message", e.getMessage()
                ));
        }
    }
}
