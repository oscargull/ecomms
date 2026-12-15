package com.ecomms.app.supplier.controller;

import com.ecomms.app.supplier.model.SupplierEntity;
import com.ecomms.app.supplier.model.SupplierDTO;
import com.ecomms.app.supplier.model.SupplierMapper;
import com.ecomms.app.supplier.service.SupplierService;
import com.ecomms.app.business.service.BusinessSuppliersService;
import com.ecomms.app.common.security.BusinessOwnershipGuard;
import com.ecomms.app.product.model.ProductDTO;
import com.ecomms.app.product.service.OpenFoodFactsService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import lombok.extern.slf4j.Slf4j;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

@Slf4j
@RestController
@RequestMapping("/api/suppliers")
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
public class SupplierController {

    @Autowired
    private SupplierService supplierService;

    @Autowired
    private SupplierMapper supplierMapper;

    @Autowired
    private OpenFoodFactsService openFoodFactsService;

    @Autowired
    private BusinessSuppliersService businessSuppliersService;

    @Autowired
    private BusinessOwnershipGuard ownershipGuard;

    @PostMapping
    public ResponseEntity<?> saveSupplier(@Valid @RequestBody SupplierDTO supplierDTO) {
        try {
            SupplierDTO supplierSaved = supplierService.saveSupplier(supplierDTO);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("supplier", supplierSaved);
            response.put("message", "Supplier saved successfully");
            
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
    public ResponseEntity<List<SupplierDTO>> listSuppliers() {
        List<SupplierEntity> suppliers = supplierService.listSuppliers();
        log.info("Suppliers: {}", suppliers);
        List<SupplierDTO> suppliersDTO = suppliers.stream()
            .map(supplierMapper::toDTO)
            .collect(Collectors.toList());
        return ResponseEntity.ok(suppliersDTO);
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getSupplier(@PathVariable Long id) {
        Optional<SupplierEntity> supplier = supplierService.getById(id);
        if (supplier.isPresent()) {
            return ResponseEntity.ok(supplierMapper.toDTO(supplier.get()));
        }
        return ResponseEntity.status(HttpStatus.NOT_FOUND)
            .body(Map.of(
                "success", false,
                "message", "Supplier no found"
            ));
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateSupplier(@PathVariable Long id, @Valid @RequestBody SupplierDTO supplierDTO) {
        Optional<SupplierEntity> supplierExisting = supplierService.getById(id);
        if (supplierExisting.isPresent()) {
            SupplierEntity supplierEntity = supplierMapper.toEntity(supplierDTO);
            SupplierEntity updated = supplierService.updateSupplier(id, supplierEntity);
            return ResponseEntity.ok(supplierMapper.toDTO(updated));
        }
        return ResponseEntity.status(HttpStatus.NOT_FOUND)
            .body(Map.of(
                "success", false,
                "message", "Supplier no found"
            ));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteSupplier(@PathVariable Long id) {
        Optional<SupplierEntity> supplier = supplierService.getById(id);
        if (supplier.isPresent()) {
            supplierService.deleteSupplier(id);
            return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Supplier deleted successfully"
            ));
        }
        return ResponseEntity.status(HttpStatus.NOT_FOUND)
            .body(Map.of(
                "success", false,
                "message", "Supplier no found"
            ));
    }

    @GetMapping("/city/{city}")
    public ResponseEntity<List<SupplierDTO>> listByCity(@PathVariable String city) {
        List<SupplierEntity> suppliers = supplierService.listByCity(city);
        List<SupplierDTO> suppliersDTO = suppliers.stream()
            .map(supplierMapper::toDTO)
            .collect(Collectors.toList());
        return ResponseEntity.ok(suppliersDTO);
    }

    @GetMapping("/business/{businessId}")
    public ResponseEntity<List<SupplierDTO>> listByBusiness(@PathVariable Long businessId) {
        if (!ownershipGuard.canAccessBusiness(businessId)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
        List<SupplierEntity> suppliers = businessSuppliersService.getSuppliersByBusiness(businessId);
        List<SupplierDTO> suppliersDTO = suppliers.stream()
            .map(supplierMapper::toDTO)
            .collect(Collectors.toList());
        return ResponseEntity.ok(suppliersDTO);
    }

    /**
     * Get provider catalog from OpenFoodFacts based on provider type
     */
    @GetMapping("/{id}/catalog")
    public ResponseEntity<?> getCatalog(@PathVariable Long id,
                                              @RequestParam(required = false, defaultValue = "50") int pageSize) {
        try {
            Optional<SupplierEntity> supplierOpt = supplierService.getById(id);
            if (supplierOpt.isEmpty()) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of(
                        "success", false,
                        "message", "Supplier no found"
                    ));
            }

            SupplierEntity supplier = supplierOpt.get();
            String categoryOpenFoodFacts = mapTypeToOpenFoodFactsCategory(supplier.getType());
            
            List<ProductDTO> products = openFoodFactsService.getByCategoryFromOpenFoodFacts(categoryOpenFoodFacts, pageSize);
            
            return ResponseEntity.ok(Map.of(
                "success", true,
                "supplier", supplierMapper.toDTO(supplier),
                "products", products
            ));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of(
                    "success", false,
                    "error", "Failed to get catálogo",
                    "message", e.getMessage()
                ));
        }
    }

    /**
     * Map supplier type to OpenFoodFacts category tags
     */
    private String mapTypeToOpenFoodFactsCategory(SupplierEntity.SupplierType type) {
        return switch (type) {
            case food -> "food";
            case beverages -> "beverages";
            case cleaning -> "cleaning-products";
            case pharmacy -> "pharmaceuticals";
            case perfumery -> "personal-care";
            case electronics -> "electronics";
            case home -> "home";
            case garden -> "garden";
            case clothing -> "clothing";
            case toys -> "toys";
            case other -> "food"; // Default to food for "other"
        };
    }
}
