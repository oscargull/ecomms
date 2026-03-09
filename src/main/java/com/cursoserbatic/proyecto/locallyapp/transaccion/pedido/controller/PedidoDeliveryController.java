package com.cursoserbatic.proyecto.locallyapp.transaccion.pedido.controller;

import com.cursoserbatic.proyecto.locallyapp.transaccion.pedido.model.PedidoEntity;
import com.cursoserbatic.proyecto.locallyapp.transaccion.pedido.repository.PedidoRepository;
import com.cursoserbatic.proyecto.locallyapp.transaccion.pedido.service.PedidoService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController("pedidoDeliveryController")
@RequestMapping("/api/pedidos/delivery")
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
public class PedidoDeliveryController {
    
    @Autowired
    private PedidoService pedidoService;
    
    @Autowired
    private PedidoRepository pedidoRepository;
    
    @PostMapping("/{pedidoId}/start")
    public ResponseEntity<?> iniciarEntrega(@PathVariable Long pedidoId) {
        try {
            PedidoEntity pedido = pedidoRepository.findById(pedidoId)
                .orElseThrow(() -> new RuntimeException("Pedido no encontrado"));
            
            // verificar si la entrega ya está en progreso o completada
            if (pedido.getEstadoEntrega() == PedidoEntity.EstadoEntrega.IN_PROGRESS) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of(
                        "success", false,
                        "message", "Entrega ya en progreso"
                    ));
            }
            
            if (pedido.getEstadoEntrega() == PedidoEntity.EstadoEntrega.DELIVERED) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of(
                        "success", false,
                        "message", "Entrega ya completada"
                    ));
            }
            
            // iniciar simulación de entrega asíncrona
            pedidoService.simularEntrega(pedidoId);
            
            return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Simulación de entrega iniciada",
                "pedidoId", pedidoId,
                "estimatedTime", pedido.getTiempoEntregaEstimado() != null ? pedido.getTiempoEntregaEstimado() : 40
            ));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of(
                    "success", false,
                    "error", "Error al iniciar entrega",
                    "message", e.getMessage()
                ));
        }
    }
    
    @GetMapping("/{pedidoId}/status")
    public ResponseEntity<?> obtenerEstadoEntrega(@PathVariable Long pedidoId) {
        try {
            PedidoEntity pedido = pedidoRepository.findById(pedidoId)
                .orElseThrow(() -> new RuntimeException("Pedido no encontrado"));
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("pedidoId", pedidoId);
            response.put("status", pedido.getEstadoEntrega() != null ? pedido.getEstadoEntrega().toString() : "PENDING");
            response.put("estimatedTime", pedido.getTiempoEntregaEstimado());
            response.put("actualTime", pedido.getTiempoEntregaReal());
            
            if (pedido.getProveedor() != null && pedido.getProveedor().getIndiceEfectividad() != null) {
                response.put("efficiencyIndex", pedido.getProveedor().getIndiceEfectividad());
            }
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(Map.of(
                    "success", false,
                    "error", "Pedido no encontrado",
                    "message", e.getMessage()
                ));
        }
    }
}

