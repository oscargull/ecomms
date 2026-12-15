package com.ecomms.app.transaction.order.controller;

import com.ecomms.app.transaction.order.model.OrderEntity;
import com.ecomms.app.transaction.order.model.OrderDTO;
import com.ecomms.app.transaction.order.model.OrderMapper;
import com.ecomms.app.transaction.order.model.OrderItemDTO;
import com.ecomms.app.transaction.order.model.OrderItemEntity;
import com.ecomms.app.transaction.order.model.OrderItemMapper;
import com.ecomms.app.transaction.order.repository.OrderItemRepository;
import com.ecomms.app.transaction.order.service.OrderService;
import com.ecomms.app.common.security.BusinessOwnershipGuard;
import org.springframework.security.access.AccessDeniedException;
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
@RequestMapping("/api/orders")
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
public class OrderController {

    @Autowired
    private OrderService orderService;

    @Autowired
    private OrderMapper orderMapper;

    @Autowired
    private OrderItemMapper orderItemMapper;

    @Autowired
    private OrderItemRepository orderItemRepository;

    @Autowired
    private BusinessOwnershipGuard ownershipGuard;

    @PostMapping
    public ResponseEntity<?> saveOrder(@Valid @RequestBody OrderDTO orderDTO) {
        try {
            OrderDTO orderSaved = orderService.saveOrder(orderDTO);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("order", orderSaved);
            response.put("message", "Order saved successfully");
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of(
                    "success", false,
                    "error", "Internal server error",
                    "message", e.getMessage()
                ));
        }
    }

    @GetMapping
    public ResponseEntity<List<OrderDTO>> listOrders() {
        List<OrderEntity> orders = orderService.listOrders();
        List<OrderDTO> ordersDTO = orders.stream()
            .map(orderMapper::toDTO)
            .collect(Collectors.toList());
        return ResponseEntity.ok(ordersDTO);
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getOrder(@PathVariable Long id) {
        try {
            ownershipGuard.requireOrderOwner(id);
        } catch (AccessDeniedException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
        Optional<OrderEntity> order = orderService.getById(id);
        if (order.isPresent()) {
            return ResponseEntity.ok(orderMapper.toDTO(order.get()));
        }
        return ResponseEntity.status(HttpStatus.NOT_FOUND)
            .body(Map.of(
                "success", false,
                "message", "Order not found"
            ));
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateOrder(@PathVariable Long id, @Valid @RequestBody OrderDTO orderDTO) {
        try {
            ownershipGuard.requireOrderOwner(id);
        } catch (AccessDeniedException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
        Optional<OrderEntity> orderExisting = orderService.getById(id);
        if (orderExisting.isPresent()) {
            OrderEntity orderEntity = orderMapper.toEntity(orderDTO);
            OrderEntity updated = orderService.updateOrder(id, orderEntity);
            return ResponseEntity.ok(orderMapper.toDTO(updated));
        }
        return ResponseEntity.status(HttpStatus.NOT_FOUND)
            .body(Map.of(
                "success", false,
                "message", "Order not found"
            ));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteOrder(@PathVariable Long id) {
        try {
            ownershipGuard.requireOrderOwner(id);
        } catch (AccessDeniedException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
        Optional<OrderEntity> order = orderService.getById(id);
        if (order.isPresent()) {
            orderService.deleteOrder(id);
            return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Order deleted successfully"
            ));
        }
        return ResponseEntity.status(HttpStatus.NOT_FOUND)
            .body(Map.of(
                "success", false,
                "message", "Order not found"
            ));
    }

    @GetMapping("/status/{status}")
    public ResponseEntity<List<OrderDTO>> listByStatus(@PathVariable String status) {
        try {
            OrderEntity.OrderStatus statusEnum = OrderEntity.OrderStatus.valueOf(status.toUpperCase());
            List<OrderEntity> orders = orderService.listByStatus(statusEnum);
            List<OrderDTO> ordersDTO = orders.stream()
                .map(orderMapper::toDTO)
                .collect(Collectors.toList());
            return ResponseEntity.ok(ordersDTO);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @GetMapping("/business/{businessId}")
    public ResponseEntity<List<OrderDTO>> listByBusiness(@PathVariable Long businessId) {
        try {
            ownershipGuard.requireBusinessOwner(businessId);
        } catch (AccessDeniedException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
        List<OrderEntity> orders = orderService.listByBusiness(businessId);
        List<OrderDTO> ordersDTO = orders.stream()
            .map(orderMapper::toDTO)
            .collect(Collectors.toList());
        return ResponseEntity.ok(ordersDTO);
    }

    @GetMapping("/supplier/{supplierId}")
    public ResponseEntity<List<OrderDTO>> listBySupplier(@PathVariable Long supplierId) {
        List<OrderEntity> orders = orderService.listBySupplier(supplierId);
        List<OrderDTO> ordersDTO = orders.stream()
            .map(orderMapper::toDTO)
            .collect(Collectors.toList());
        return ResponseEntity.ok(ordersDTO);
    }

    // crea order con items
    @PostMapping("/with-items")
    public ResponseEntity<?> createOrderWithItems(
            @Valid @RequestBody Map<String, Object> request) {
        try {
            Object businessIdValue = ((Map<String, Object>) request.get("order")).get("businessId");
            ownershipGuard.requireBusinessOwner(Long.valueOf(businessIdValue.toString()));
            // extract datos del order
            @SuppressWarnings("unchecked")
            Map<String, Object> orderData = (Map<String, Object>) request.get("order");
            OrderDTO orderDTO = mapToOrderDTO(orderData);

            // extract items
            @SuppressWarnings("unchecked")
            List<Map<String, Object>> itemsData = (List<Map<String, Object>>) request.get("items");
            List<OrderItemDTO> items = itemsData.stream()
                .map(this::mapToOrderItemDTO)
                .collect(Collectors.toList());

            OrderDTO orderCreated = orderService.createOrderWithItems(orderDTO, items);

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("order", orderCreated);
            response.put("message", "Order created successfully");

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of(
                    "success", false,
                    "error", "Failed to create order",
                    "message", e.getMessage()
                ));
        }
    }

    // gets order con items
    @GetMapping("/{id}/details")
    public ResponseEntity<?> getOrderWithItems(@PathVariable Long id) {
        try {
            OrderDTO order = orderService.getOrderWithItems(id);
            
            // get items
            List<OrderItemEntity> items = orderItemRepository.findByOrder_OrderId(id);
            List<OrderItemDTO> itemsDTO = items.stream()
                .map(orderItemMapper::toDTO)
                .collect(Collectors.toList());

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("order", order);
            response.put("items", itemsDTO);

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(Map.of(
                    "success", false,
                    "message", e.getMessage()
                ));
        }
    }

    // brand order como received y actualiza inventory
    @PostMapping("/{id}/receive")
    public ResponseEntity<?> receiveOrder(
            @PathVariable Long id,
            @RequestBody Map<String, Object> request) {
        try {
            ownershipGuard.requireOrderOwner(id);
            @SuppressWarnings("unchecked")
            List<Map<String, Object>> itemsData = (List<Map<String, Object>>) request.get("items");
            List<OrderItemDTO> itemsReceiveds = itemsData.stream()
                .map(this::mapToOrderItemDTO)
                .collect(Collectors.toList());

            OrderDTO orderReceived = orderService.receiveOrder(id, itemsReceiveds);

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("order", orderReceived);
            response.put("message", "Order branddo como received e inventory updated");

            return ResponseEntity.ok(response);
        } catch (IllegalStateException | IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body(Map.of(
                    "success", false,
                    "error", "Failed to receive order",
                    "message", e.getMessage()
                ));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of(
                    "success", false,
                    "error", "Internal server error",
                    "message", e.getMessage()
                ));
        }
    }

    // helper methods
    private OrderDTO mapToOrderDTO(Map<String, Object> data) {
        OrderDTO dto = new OrderDTO();
        if (data.get("businessId") != null) {
            dto.setBusinessId(Long.valueOf(data.get("businessId").toString()));
        }
        if (data.get("supplierId") != null) {
            dto.setSupplierId(Long.valueOf(data.get("supplierId").toString()));
        }
        if (data.get("status") != null) {
            dto.setStatus(OrderEntity.OrderStatus.valueOf(data.get("status").toString()));
        }
        if (data.get("description") != null) {
            dto.setDescription(data.get("description").toString());
        }
        return dto;
    }

    private OrderItemDTO mapToOrderItemDTO(Map<String, Object> data) {
        OrderItemDTO dto = new OrderItemDTO();
        if (data.get("productId") != null) {
            dto.setProductId(Long.valueOf(data.get("productId").toString()));
        }
        if (data.get("quantity") != null) {
            dto.setQuantity(Integer.valueOf(data.get("quantity").toString()));
        }
        if (data.get("unitPrice") != null) {
            dto.setUnitPrice(new java.math.BigDecimal(data.get("unitPrice").toString()));
        }
        return dto;
    }
}
