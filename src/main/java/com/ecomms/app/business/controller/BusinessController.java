package com.ecomms.app.business.controller;

import com.ecomms.app.location.service.GeoService;
import com.ecomms.app.business.model.BusinessEntity;
import com.ecomms.app.business.dto.BusinessDTO;
import com.ecomms.app.business.model.BusinessMapper;
import com.ecomms.app.business.dto.PendingBusinessDTO;
import com.ecomms.app.business.service.AdminBusinessService;
import com.ecomms.app.business.service.BusinessInventoryService;
import com.ecomms.app.business.service.BusinessSuppliersService;
import com.ecomms.app.business.service.BusinessService;
import com.ecomms.app.business.service.BusinessCustomersService;
import com.ecomms.app.business.service.BusinessStatisticsService;
import com.ecomms.app.business.dto.BusinessCustomerDTO;
import com.ecomms.app.business.dto.BusinessStatsDTO;
import com.ecomms.app.product.model.ProductEntity;
import com.ecomms.app.product.model.ProductMapper;
import com.ecomms.app.product.model.ProductDTO;
import com.ecomms.app.product.service.ProductService;
import com.ecomms.app.product.service.OpenFoodFactsService;
import com.ecomms.app.common.security.BusinessOwnershipGuard;

import lombok.RequiredArgsConstructor;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

import lombok.extern.slf4j.Slf4j;

@Slf4j
@RestController
@RequestMapping("/api/businesses")
@RequiredArgsConstructor
public class BusinessController {
    
    private final BusinessService businessService;
    private final BusinessMapper businessMapper;
    private final ProductMapper productMapper;
    private final BusinessSuppliersService businessSuppliersService;
    private final BusinessInventoryService businessInventoryService;
    private final GeoService geoService;
    private final BusinessCustomersService businessCustomersService;
    private final BusinessStatisticsService businessStatisticsService;
    private final ProductService productService;
    private final OpenFoodFactsService openFoodFactsService;
    private final AdminBusinessService adminBusinessService;
    private final BusinessOwnershipGuard ownershipGuard;

    @GetMapping(produces = MediaType.APPLICATION_JSON_VALUE)
    public List<BusinessDTO> listBusinesses(){
        return businessService.listBusinesses().stream()
                .map(businessMapper::toDTO)
                .collect(Collectors.toList());
    }

    @GetMapping("/pending")
    public ResponseEntity<List<PendingBusinessDTO>> listBusinessesPending() {
        if (!ownershipGuard.isAdmin()) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
        return ResponseEntity.ok(adminBusinessService.listPending());
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getBusiness(@PathVariable Long id) {
        Optional<BusinessEntity> business = businessService.getById(id);
        if (business.isPresent()) {
            // convertir a DTO para evitar problemas de references circulares
            BusinessDTO dto = businessMapper.toDTO(business.get());
            return ResponseEntity.ok(dto);
        } else {
            return ResponseEntity.notFound().build();
        }
    }

    @GetMapping(value = "/nearby", produces = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<List<BusinessDTO>> getBusinessesNearby(@RequestParam Double latitude,
                                                                @RequestParam Double longitude,
                                                                @RequestParam(defaultValue = "5") Double radioKm) {
        return ResponseEntity.ok(geoService.findBusinessesNearby(latitude, longitude, radioKm));
    }

    @GetMapping(value = "/nearby/customer/{customerId}", produces = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<List<BusinessDTO>> getBusinessesNearCustomer(@PathVariable Long customerId,
                                                                      @RequestParam(defaultValue = "5") Double radioKm) {
        ownershipGuard.requireCustomer(customerId); // the distances give away where the customer lives
        log.info("GET /businesses/nearby/customer/{} - Buscando businesses nearbys para customer {} con radio {} km", 
                 customerId, customerId, radioKm);
        try {
            List<BusinessDTO> businesses = geoService.findBusinessesNearCustomer(customerId, radioKm);
            log.info("GET /businesses/nearby/customer/{} - Founds {} businesses nearbys", 
                     customerId, businesses != null ? businesses.size() : 0);
            return ResponseEntity.ok()
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(businesses);
        } catch (Exception e) {
            log.error("GET /businesses/nearby/customer/{} - Failed to search businesses nearbys: {}", 
                      customerId, e.getMessage(), e);
            throw e;
        }
    }

    @GetMapping("/{id}/inventory")
    public ResponseEntity<?> getInventoryByBusiness(@PathVariable Long id) {
        if (!ownershipGuard.canAccessBusiness(id)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
        List<ProductEntity> inventory = businessInventoryService.getInventoryByBusiness(id);
        List<ProductDTO> inventoryDTO = inventory.stream()
                .map(productMapper::toDTO)
                .collect(Collectors.toList());
        return ResponseEntity.ok(inventoryDTO);
    }

    /**
     * Devuelve un summary de customers que han purchasedo en este business
     * (histórico), con número de orders, total gastado y flag VIP.
     */
    @GetMapping("/{id}/customers")
    public ResponseEntity<List<BusinessCustomerDTO>> getCustomersByBusiness(@PathVariable Long id) {
        if (!ownershipGuard.canAccessBusiness(id)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
        List<BusinessCustomerDTO> customers = businessCustomersService.getCustomersByBusiness(id);
        return ResponseEntity.ok(customers);
    }

    /**
     * Brand o desbrand un customer como VIP para este business.
     */
    @PostMapping("/{businessId}/customers/{customerId}/vip")
    public ResponseEntity<?> setCustomerVip(@PathVariable Long businessId,
                                           @PathVariable Long customerId,
                                           @RequestBody Map<String, Object> payload) {
        try {
            ownershipGuard.requireBusinessOwner(businessId);
            Object vipValue = payload.get("vip");
            boolean vip = vipValue != null && Boolean.parseBoolean(vipValue.toString());
            businessCustomersService.establecerVip(businessId, customerId, vip);
            return ResponseEntity.ok(Map.of(
                    "success", true,
                    "vip", vip
            ));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Failed to update el status VIP del customer"));
        }
    }

    /**
     * Devuelve métricas básicas de sales/orders/top products del business.
     */
    @GetMapping("/{id}/statistics")
    public ResponseEntity<BusinessStatsDTO> getBusinessStatistics(@PathVariable Long id) {
        if (!ownershipGuard.canAccessBusiness(id)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
        BusinessStatsDTO stats = businessStatisticsService.getStatistics(id);
        return ResponseEntity.ok(stats);
    }

    @GetMapping("/{id}/inventory/on-sale")
    public ResponseEntity<?> getInventoryOnSaleByBusiness(@PathVariable Long id) {
        // Public storefront catalog: any buyer (or anonymous) can browse what a
        // store has on sale. Only the full /inventory listing stays owner-only.
        List<ProductEntity> products = businessInventoryService.getInventoryOnSaleByBusiness(id);
        List<ProductDTO> productsDTO = products.stream()
                .map(productMapper::toDTO)
                .collect(Collectors.toList());
        return ResponseEntity.ok(productsDTO);
    }

    @PostMapping("/{businessId}/inventory/on-sale")
    public ResponseEntity<?> setProductsOnSale(@PathVariable Long businessId, @RequestBody Map<String, Object> request) {
        try {
            ownershipGuard.requireBusinessOwner(businessId);
            @SuppressWarnings("unchecked")
            List<Map<String, Object>> products = (List<Map<String, Object>>) request.get("products");
            if (products == null || products.isEmpty()) {
                return ResponseEntity.badRequest()
                    .body(Map.of("error", "Lista de products requerida"));
            }

            for (Map<String, Object> productData : products) {
                Long productId = Long.parseLong(productData.get("productId").toString());
                java.math.BigDecimal salePrice = null;
                if (productData.get("salePrice") != null) {
                    salePrice = new java.math.BigDecimal(productData.get("salePrice").toString());
                }
                businessInventoryService.setProductOnSale(businessId, productId, true, salePrice);
            }

            return ResponseEntity.ok(Map.of("success", true, "message", "Products addeds to the sale successfully"));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of("error", "Failed to update products en sale: " + e.getMessage()));
        }
    }

    @DeleteMapping("/{businessId}/inventory/on-sale/{productId}")
    public ResponseEntity<?> deleteProductFromSale(@PathVariable Long businessId, @PathVariable Long productId) {
        try {
            ownershipGuard.requireBusinessOwner(businessId);
            businessInventoryService.setProductOnSale(businessId, productId, false, null);
            return ResponseEntity.ok(Map.of("success", true, "message", "Product deleted de la sale successfully"));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of("error", "Failed to delete product de la sale: " + e.getMessage()));
        }
    }

    @PostMapping("/{businessId}/inventory/offer/{productId}")
    public ResponseEntity<?> setProductOnOffer(@PathVariable Long businessId,
                                                 @PathVariable Long productId,
                                                 @RequestBody Map<String, Object> request) {
        try {
            ownershipGuard.requireBusinessOwner(businessId);
            boolean onOffer = request.get("onOffer") != null && Boolean.parseBoolean(request.get("onOffer").toString());
            java.math.BigDecimal discountedPrice = null;
            if (request.get("discountedPrice") != null) {
                discountedPrice = new java.math.BigDecimal(request.get("discountedPrice").toString());
            }
            businessInventoryService.setProductOnOffer(businessId, productId, onOffer, discountedPrice);
            return ResponseEntity.ok(Map.of("success", true, "message", "Status de offer updated correctamente"));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest()
                .body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of("error", "Failed to update offer: " + e.getMessage()));
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteBusinessAPI(@PathVariable Long id) {
        ownershipGuard.requireBusinessOwner(id);
        businessService.deleteBusiness(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{businessId}/suppliers/{supplierId}")
    public ResponseEntity<?> addSupplierToBusiness(@PathVariable Long businessId,
                                                   @PathVariable Long supplierId) {
        try {
            ownershipGuard.requireBusinessOwner(businessId);
            businessSuppliersService.addSupplierToBusiness(businessId, supplierId);
            return ResponseEntity.ok(Map.of("success", true, "message", "Supplier added al business successfully"));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of("error", "Failed to add supplier al business: " + e.getMessage()));
        }
    }

    /**
     * registra un POI de OpenStreetMap como business.
     * si el user está authenticated, lo vincula a ese user. de lo contrario, crea un business pending sin user.
     * el user se createá y vinculará cuando el admin apruebe el business.
     */
    @PostMapping("/register-business")
    public ResponseEntity<?> registerPOI(@RequestBody Map<String, Object> poiData) {
        try {
            String username = getUsername();

            BusinessEntity business = businessService.createBusinessFromPOI(username, poiData);
            // convertir a DTO para evitar problemas de references circulares
            BusinessDTO dto = businessMapper.toDTO(business);
            return ResponseEntity.status(HttpStatus.CREATED).body(dto);
        } catch (DataIntegrityViolationException e) {
            // maneja violaciones de restricciones de database (ej., restricción única en name)
            String errorMessage = "Ya existe un business con ese name";
            if (e.getMessage() != null && e.getMessage().contains("name")) {
                errorMessage = "Ya existe un business con ese name";
            }
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body(Map.of("error", errorMessage));
        } catch (RuntimeException e) {
            // maneja name duplicate o errores de validation
            if (e.getMessage() != null && 
                (e.getMessage().contains("Ya existe un business") || 
                 e.getMessage().contains("name del business es requerido"))) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("error", e.getMessage()));
            }
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of("error", "Failed to register POI: " + e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of("error", "Failed to register POI: " + e.getMessage()));
        }
    }

    /**
     * selecciona/asocia un business con el user actual
     */
    @PostMapping("/select")
    public ResponseEntity<?> selectBusiness(@RequestBody Map<String, Object> request) {
        try {
            String username = getUsername();
            if (username == null) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", "User no authenticated"));
            }

            Object businessIdValue = request.get("business_id");
            if (businessIdValue == null) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("error", "business_id es requerido"));
            }

            Long businessId = Long.parseLong(businessIdValue.toString());
            businessService.addBusinessToUser(username, businessId);
            return ResponseEntity.ok(Map.of("success", true, "message", "Business selected successfully"));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                .body(Map.of("error", "Failed to select business: " + e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of("error", "Failed to select business: " + e.getMessage()));
        }
    }

    /**
     * gets el business del user actual (si tiene uno asignado)
     */
    @GetMapping("/my-business")
    public ResponseEntity<?> getMyBusiness() {
        try {
            String username = getUsername();
            if (username == null) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", "User no authenticated"));
            }

            Optional<BusinessEntity> business = businessService.getBusinessByUser(username);
            if (business.isPresent()) {
                // convertir a DTO para evitar problemas de references circulares
                BusinessDTO dto = businessMapper.toDTO(business.get());
                return ResponseEntity.ok(dto);
            } else {
                return ResponseEntity.ok(null);
            }
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of("error", "Failed to get business: " + e.getMessage()));
        }
    }

    /**
     * Agrega un product al inventory del business del user authenticated usando un código de barras.
     * Obtiene el product desde OpenFoodFacts si does not exist in the database.
     */
    @PostMapping("/my-business/inventory/scan")
    public ResponseEntity<?> addProductByBarcode(@RequestBody Map<String, Object> request) {
        try {
            String username = getUsername();
            if (username == null) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", "User no authenticated"));
            }

            // get el business del user authenticated
            Optional<BusinessEntity> businessOpt = businessService.getBusinessByUser(username);
            if (businessOpt.isEmpty()) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("error", "No se encontró un business asignado a este user"));
            }

            BusinessEntity business = businessOpt.get();
            String barcode = request.get("barcode") != null ? request.get("barcode").toString() : null;
            
            if (barcode == null || barcode.trim().isEmpty()) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("error", "El código de barras es requerido"));
            }

            // Get el product: primero de la BD local, luego de OpenFoodFacts
            ProductDTO productDTO;
            try {
                // Intentamos get el product por código de barras de la BD local
                Optional<ProductEntity> productLocal = productService.getProductByCode(barcode);
                if (productLocal.isPresent()) {
                    productDTO = productMapper.toDTO(productLocal.get());
                } else {
                    // Si does not exist localmente, buscamos en OpenFoodFacts
                    productDTO = openFoodFactsService.getFromOpenFoodFacts(barcode);
                }
            } catch (Exception e) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("error", "Product not found (ni local ni OpenFoodFacts): " + e.getMessage()));
            }

            // Convertir DTO a Entity
            ProductEntity productEntity = productMapper.toEntity(productDTO);
            
            // Add el product al inventory del business
            businessInventoryService.addProductToBusiness(business.getBusinessId(), productEntity);

            return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Product added al inventory successfully",
                "product", productDTO
            ));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            log.error("Failed to add product por código de barras: {}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of("error", "Failed to add product: " + e.getMessage()));
        }
    }

    /**
     * Actualiza datos básicos de configuración del business del user authenticated,
     * como openingHours o parámetros de delivery (radio y suplemento fuera de radio).
     */
    @PutMapping("/my-business/config")
    public ResponseEntity<?> updateMyBusinessConfiguration(@RequestBody Map<String, Object> payload) {
        try {
            String username = getUsername();
            if (username == null) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", "User no authenticated"));
            }

            Optional<BusinessEntity> businessOpt = businessService.getBusinessByUser(username);
            if (businessOpt.isEmpty()) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("error", "No se encontró un business asignado a este user"));
            }

            BusinessEntity business = businessOpt.get();

            // Nota: parsing defensivo para evitar NumberFormatException con null/strings raras
            if (payload.containsKey("openingHours")) {
                Object openingHours = payload.get("openingHours");
                business.setOpeningHours(openingHours != null ? openingHours.toString() : null);
            }

            if (payload.containsKey("delivery_radius_km")) {
                Object radius = payload.get("delivery_radius_km");
                if (radius == null || radius.toString().trim().isEmpty()) {
                    business.setDeliveryRadiusKm(null);
                } else {
                    try {
                        business.setDeliveryRadiusKm(new java.math.BigDecimal(radius.toString()));
                    } catch (NumberFormatException ex) {
                        return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                            .body(Map.of("error", "Valor inválido para delivery_radius_km"));
                    }
                }
            }

            if (payload.containsKey("delivery_extra_cost_outside_radius")) {
                Object extra = payload.get("delivery_extra_cost_outside_radius");
                if (extra == null || extra.toString().trim().isEmpty()) {
                    business.setDeliveryExtraCostOutsideRadius(java.math.BigDecimal.ZERO);
                } else {
                    try {
                        business.setDeliveryExtraCostOutsideRadius(new java.math.BigDecimal(extra.toString()));
                    } catch (NumberFormatException ex) {
                        return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                            .body(Map.of("error", "Valor inválido para delivery_extra_cost_outside_radius"));
                    }
                }
            }

            BusinessEntity updated = businessService.createBusiness(business);
            BusinessDTO dto = businessMapper.toDTO(updated);
            return ResponseEntity.ok(dto);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of("error", "Failed to update configuración de business: " + e.getMessage()));
        }
    }

    // método helper para get el username del user authenticated
    private String getUsername() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.getName() != null && !"anonymousUser".equals(auth.getName())) {
            return auth.getName();
        }
        return null;
    }
}
