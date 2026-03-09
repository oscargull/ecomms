package com.cursoserbatic.proyecto.locallyapp.transaccion.pedido.controller;

import com.cursoserbatic.proyecto.locallyapp.transaccion.pedido.model.PedidoEntity;
import com.cursoserbatic.proyecto.locallyapp.transaccion.pedido.model.PedidoDTO;
import com.cursoserbatic.proyecto.locallyapp.transaccion.pedido.model.PedidoMapper;
import com.cursoserbatic.proyecto.locallyapp.transaccion.pedido.model.PedidoItemDTO;
import com.cursoserbatic.proyecto.locallyapp.transaccion.pedido.model.PedidoItemEntity;
import com.cursoserbatic.proyecto.locallyapp.transaccion.pedido.model.PedidoItemMapper;
import com.cursoserbatic.proyecto.locallyapp.transaccion.pedido.repository.PedidoItemRepository;
import com.cursoserbatic.proyecto.locallyapp.transaccion.pedido.service.PedidoService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/pedidos")
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
public class PedidoController {

    @Autowired
    private PedidoService pedidoService;

    @Autowired
    private PedidoMapper pedidoMapper;

    @Autowired
    private PedidoItemMapper pedidoItemMapper;

    @Autowired
    private PedidoItemRepository pedidoItemRepository;

    @PostMapping
    public ResponseEntity<?> guardarPedido(@Valid @RequestBody PedidoDTO pedidoDTO) {
        try {
            PedidoDTO pedidoGuardado = pedidoService.guardarPedido(pedidoDTO);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("pedido", pedidoGuardado);
            response.put("mensaje", "Pedido guardado exitosamente");
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of(
                    "success", false,
                    "error", "Error interno del servidor",
                    "mensaje", e.getMessage()
                ));
        }
    }

    @GetMapping
    public ResponseEntity<List<PedidoDTO>> listarPedidos() {
        List<PedidoEntity> pedidos = pedidoService.listarPedidos();
        List<PedidoDTO> pedidosDTO = pedidos.stream()
            .map(pedidoMapper::toDTO)
            .collect(Collectors.toList());
        return ResponseEntity.ok(pedidosDTO);
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> obtenerPedido(@PathVariable Long id) {
        Optional<PedidoEntity> pedido = pedidoService.obtenerPorId(id);
        if (pedido.isPresent()) {
            return ResponseEntity.ok(pedidoMapper.toDTO(pedido.get()));
        }
        return ResponseEntity.status(HttpStatus.NOT_FOUND)
            .body(Map.of(
                "success", false,
                "mensaje", "Pedido no encontrado"
            ));
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> actualizarPedido(@PathVariable Long id, @Valid @RequestBody PedidoDTO pedidoDTO) {
        Optional<PedidoEntity> pedidoExistente = pedidoService.obtenerPorId(id);
        if (pedidoExistente.isPresent()) {
            PedidoEntity pedidoEntity = pedidoMapper.toEntity(pedidoDTO);
            PedidoEntity actualizado = pedidoService.actualizarPedido(id, pedidoEntity);
            return ResponseEntity.ok(pedidoMapper.toDTO(actualizado));
        }
        return ResponseEntity.status(HttpStatus.NOT_FOUND)
            .body(Map.of(
                "success", false,
                "mensaje", "Pedido no encontrado"
            ));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> eliminarPedido(@PathVariable Long id) {
        Optional<PedidoEntity> pedido = pedidoService.obtenerPorId(id);
        if (pedido.isPresent()) {
            pedidoService.eliminarPedido(id);
            return ResponseEntity.ok(Map.of(
                "success", true,
                "mensaje", "Pedido eliminado exitosamente"
            ));
        }
        return ResponseEntity.status(HttpStatus.NOT_FOUND)
            .body(Map.of(
                "success", false,
                "mensaje", "Pedido no encontrado"
            ));
    }

    @GetMapping("/estado/{estado}")
    public ResponseEntity<List<PedidoDTO>> listarPorEstado(@PathVariable String estado) {
        try {
            PedidoEntity.EstadoPedido estadoEnum = PedidoEntity.EstadoPedido.valueOf(estado.toUpperCase());
            List<PedidoEntity> pedidos = pedidoService.listarPorEstado(estadoEnum);
            List<PedidoDTO> pedidosDTO = pedidos.stream()
                .map(pedidoMapper::toDTO)
                .collect(Collectors.toList());
            return ResponseEntity.ok(pedidosDTO);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @GetMapping("/negocio/{negocioId}")
    public ResponseEntity<List<PedidoDTO>> listarPorNegocio(@PathVariable Long negocioId) {
        List<PedidoEntity> pedidos = pedidoService.listarPorNegocio(negocioId);
        List<PedidoDTO> pedidosDTO = pedidos.stream()
            .map(pedidoMapper::toDTO)
            .collect(Collectors.toList());
        return ResponseEntity.ok(pedidosDTO);
    }

    @GetMapping("/proveedor/{proveedorId}")
    public ResponseEntity<List<PedidoDTO>> listarPorProveedor(@PathVariable Long proveedorId) {
        List<PedidoEntity> pedidos = pedidoService.listarPorProveedor(proveedorId);
        List<PedidoDTO> pedidosDTO = pedidos.stream()
            .map(pedidoMapper::toDTO)
            .collect(Collectors.toList());
        return ResponseEntity.ok(pedidosDTO);
    }

    // crea pedido con items
    @PostMapping("/con-items")
    public ResponseEntity<?> crearPedidoConItems(
            @Valid @RequestBody Map<String, Object> request) {
        try {
            // extraer datos del pedido
            @SuppressWarnings("unchecked")
            Map<String, Object> pedidoData = (Map<String, Object>) request.get("pedido");
            PedidoDTO pedidoDTO = mapToPedidoDTO(pedidoData);

            // extraer items
            @SuppressWarnings("unchecked")
            List<Map<String, Object>> itemsData = (List<Map<String, Object>>) request.get("items");
            List<PedidoItemDTO> items = itemsData.stream()
                .map(this::mapToPedidoItemDTO)
                .collect(Collectors.toList());

            PedidoDTO pedidoCreado = pedidoService.crearPedidoConItems(pedidoDTO, items);

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("pedido", pedidoCreado);
            response.put("mensaje", "Pedido creado exitosamente");

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of(
                    "success", false,
                    "error", "Error al crear pedido",
                    "mensaje", e.getMessage()
                ));
        }
    }

    // obtiene pedido con items
    @GetMapping("/{id}/detalles")
    public ResponseEntity<?> obtenerPedidoConItems(@PathVariable Long id) {
        try {
            PedidoDTO pedido = pedidoService.obtenerPedidoConItems(id);
            
            // obtener items
            List<PedidoItemEntity> items = pedidoItemRepository.findByPedido_PedidoId(id);
            List<PedidoItemDTO> itemsDTO = items.stream()
                .map(pedidoItemMapper::toDTO)
                .collect(Collectors.toList());

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("pedido", pedido);
            response.put("items", itemsDTO);

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(Map.of(
                    "success", false,
                    "mensaje", e.getMessage()
                ));
        }
    }

    // marca pedido como recibido y actualiza inventario
    @PostMapping("/{id}/recibir")
    public ResponseEntity<?> recibirPedido(
            @PathVariable Long id,
            @RequestBody Map<String, Object> request) {
        try {
            @SuppressWarnings("unchecked")
            List<Map<String, Object>> itemsData = (List<Map<String, Object>>) request.get("items");
            List<PedidoItemDTO> itemsRecibidos = itemsData.stream()
                .map(this::mapToPedidoItemDTO)
                .collect(Collectors.toList());

            PedidoDTO pedidoRecibido = pedidoService.recibirPedido(id, itemsRecibidos);

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("pedido", pedidoRecibido);
            response.put("mensaje", "Pedido marcado como recibido e inventario actualizado");

            return ResponseEntity.ok(response);
        } catch (IllegalStateException | IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body(Map.of(
                    "success", false,
                    "error", "Error al recibir pedido",
                    "mensaje", e.getMessage()
                ));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of(
                    "success", false,
                    "error", "Error interno del servidor",
                    "mensaje", e.getMessage()
                ));
        }
    }

    // métodos auxiliares
    private PedidoDTO mapToPedidoDTO(Map<String, Object> data) {
        PedidoDTO dto = new PedidoDTO();
        if (data.get("negocioId") != null) {
            dto.setNegocioId(Long.valueOf(data.get("negocioId").toString()));
        }
        if (data.get("proveedorId") != null) {
            dto.setProveedorId(Long.valueOf(data.get("proveedorId").toString()));
        }
        if (data.get("estado") != null) {
            dto.setEstado(PedidoEntity.EstadoPedido.valueOf(data.get("estado").toString()));
        }
        if (data.get("descripcion") != null) {
            dto.setDescripcion(data.get("descripcion").toString());
        }
        return dto;
    }

    private PedidoItemDTO mapToPedidoItemDTO(Map<String, Object> data) {
        PedidoItemDTO dto = new PedidoItemDTO();
        if (data.get("productoId") != null) {
            dto.setProductoId(Long.valueOf(data.get("productoId").toString()));
        }
        if (data.get("cantidad") != null) {
            dto.setCantidad(Integer.valueOf(data.get("cantidad").toString()));
        }
        if (data.get("precioUnitario") != null) {
            dto.setPrecioUnitario(new java.math.BigDecimal(data.get("precioUnitario").toString()));
        }
        return dto;
    }
}

