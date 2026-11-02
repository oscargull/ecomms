package com.amazin.app.chat.controller;

import com.amazin.app.product.model.ProductDTO;
import com.amazin.app.product.model.ProductCategory;
import com.amazin.app.product.service.ProductService;
import com.amazin.app.transaction.purchase.model.PurchaseEntity;
import com.amazin.app.transaction.purchase.service.PurchaseService;
import com.amazin.app.transaction.order.model.OrderEntity;
import com.amazin.app.transaction.order.service.OrderService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

// endpoints de herramientas para que el agente LangChain los llame
@RestController
@RequestMapping("/api/tools")
@CrossOrigin(origins = "*")
public class AgentToolsController {

    @Autowired
    private ProductService productService;

    @Autowired
    private PurchaseService purchaseService;

    @Autowired
    private OrderService orderService;

    // busca products por query, categoría o rango de price
    // interfaz simple - no se necesita QuerySpecification
    @GetMapping(value = "/search-products", produces = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<List<ProductDTO>> searchProducts(
            @RequestParam(required = false) String query,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) Double maxPrice,
            @RequestParam(required = false) Integer limit
    ) {
        try {
            List<ProductDTO> products;

            // handle "*" como "get all"
            if (query != null && "*".equals(query)) {
                products = productService.getProductsFromBase();
            } else if (query != null && !query.trim().isEmpty()) {
                // search simple de texto - filter por título
                products = productService.getProductsFromBase().stream()
                        .filter(p -> p.getTitle() != null && 
                                p.getTitle().toLowerCase().contains(query.toLowerCase()))
                        .collect(Collectors.toList());
            } else {
                // sin query - return all
                products = productService.getProductsFromBase();
            }

            // apply filtro de categoría
            if (category != null && !category.trim().isEmpty()) {
                products = products.stream()
                        .filter(p -> p.getCategory() != null && 
                                p.getCategory().equalsIgnoreCase(category.trim()))
                        .collect(Collectors.toList());
            }

            // apply filtro de price máximo
            if (maxPrice != null) {
                products = products.stream()
                        .filter(p -> p.getPrice() != null && 
                                p.getPrice().doubleValue() <= maxPrice)
                        .collect(Collectors.toList());
            }

            // apply límite
            if (limit != null && limit > 0) {
                products = products.stream()
                        .limit(limit)
                        .collect(Collectors.toList());
            }

            return ResponseEntity.ok(products);
        } catch (Exception e) {
            // return lista vacía en caso de error (según contrato de herramienta LangChain)
            return ResponseEntity.ok(List.of());
        }
    }

    // gets orders de user (purchases) por ID de user
    // nota: userId debe ser customerId en este sistema
    @GetMapping(value = "/get-user-orders", produces = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<List<Map<String, Object>>> getUserOrders(
            @RequestParam String userId
    ) {
        try {
            Long customerId = Long.parseLong(userId);
            List<PurchaseEntity> purchases = purchaseService.listByCustomer(customerId);
            
            // convertir a formato de mapa simple para LangChain
            List<Map<String, Object>> orders = purchases.stream()
                    .map(purchase -> {
                        Map<String, Object> order = new HashMap<>();
                        order.put("id", purchase.getPurchaseId());
                        order.put("orderId", purchase.getPurchaseId()); // para compatibilidad
                        order.put("status", purchase.getStatus() != null ? purchase.getStatus().name() : "PENDING");
                        order.put("date", purchase.getPurchaseDate());
                        order.put("total", purchase.getTotalPrice());
                        order.put("description", purchase.getDescription());
                        return order;
                    })
                    .collect(Collectors.toList());
            
            return ResponseEntity.ok(orders);
        } catch (Exception e) {
            // return lista vacía en caso de error
            return ResponseEntity.ok(List.of());
        }
    }

    // gets estadísticas de business para un seller
    // nota: sellerId debe ser businessId en este sistema
    @GetMapping(value = "/get-business-statistics", produces = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<Map<String, Object>> getBusinessStatistics(
            @RequestParam String sellerId
    ) {
        try {
            Long businessId = Long.parseLong(sellerId);
            
            // get all los orders para este business
            List<OrderEntity> orders = orderService.listByBusiness(businessId);
            
            // calculate estadísticas
            long totalOrders = orders.size();
            double totalSales = orders.stream()
                    .filter(p -> p.getTotalPrice() != null)
                    .mapToDouble(p -> p.getTotalPrice().doubleValue())
                    .sum();
            
            double averageOrderValue = totalOrders > 0 ? totalSales / totalOrders : 0.0;
            
            // contar por status
            long receivedOrders = orders.stream()
                    .filter(p -> p.getStatus() != null && 
                            (p.getStatus().name().equals("RECEIVED") || 
                             p.getStatus().name().equals("COMPLETED")))
                    .count();
            
            Map<String, Object> stats = new HashMap<>();
            stats.put("totalSales", totalSales);
            stats.put("totalOrders", totalOrders);
            stats.put("averageOrderValue", averageOrderValue);
            stats.put("completedOrders", receivedOrders);
            stats.put("pendingOrders", totalOrders - receivedOrders);
            
            return ResponseEntity.ok(stats);
        } catch (Exception e) {
            // return estadísticas vacías en caso de error
            return ResponseEntity.ok(new HashMap<>());
        }
    }

    // gets información detallada sobre un product específico por ID
    @GetMapping(value = "/get-details-product", produces = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<ProductDTO> getProductDetails(
            @RequestParam Integer productId
    ) {
        try {
            return productService.getProductById(productId.longValue())
                    .map(product -> {
                        ProductDTO dto = new ProductDTO();
                        dto.setProductId(product.getProductId());
                        dto.setTitle(product.getTitle());
                        dto.setPrice(product.getPrice());
                        dto.setDescription(product.getDescription());
                        dto.setCategory(product.getCategory() == null ? null : product.getCategory().key());
                        dto.setImageUrl(product.getImageUrl());
                        dto.setCode(product.getCode());
                        dto.setBrand(product.getBrand());
                        return dto;
                    })
                    .map(ResponseEntity::ok)
                    .orElse(ResponseEntity.ok(new ProductDTO()));
        } catch (Exception e) {
            // return DTO vacío en caso de error
            return ResponseEntity.ok(new ProductDTO());
        }
    }
}

