package com.ecomms.app.business.controller;

import com.ecomms.app.business.model.BusinessEntity;
import com.ecomms.app.business.dto.SetupRequest;
import com.ecomms.app.business.service.BusinessService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/setup")
@RequiredArgsConstructor
public class BusinessSetupController {
    
    private final BusinessService businessService;
    
    /**
     * Obtiene los datos básicos de un business para la página de configuración inicial.
     * Endpoint: GET /api/setup/{businessId}
     */
    @GetMapping("/{businessId}")
    public ResponseEntity<?> getPageConfiguration(@PathVariable Long businessId) {
        try {
            // Get datos del business
            Optional<BusinessEntity> businessOpt = businessService.getById(businessId);
            
            if (businessOpt.isEmpty()) {
                return ResponseEntity.notFound().build();
            }
            
            BusinessEntity business = businessOpt.get();
            
            return ResponseEntity.ok(Map.of(
                "_id", business.getBusinessId(),
                "name", business.getName() != null ? business.getName() : "",
                "email", business.getEmail() != null ? business.getEmail() : ""
            ));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of("error", "Failed to get datos del business: " + e.getMessage()));
        }
    }
    
    /**
     * Completa la configuración inicial de un business creando un user y asociándolo al business.
     * Endpoint: POST /api/setup/{businessId}
     */
    @PostMapping("/{businessId}")
    public ResponseEntity<?> completeConfiguration(
        @PathVariable Long businessId,
        @Valid @RequestBody SetupRequest request
    ) {
        try {
            // Verify que el business existe
            Optional<BusinessEntity> businessOpt = businessService.getById(businessId);
            if (businessOpt.isEmpty()) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("error", "Business no found"));
            }

            businessService.completeUserSetup(businessOpt.get(), request);
            
            return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Cuenta configurada successfully"
            ));
        } catch (IllegalArgumentException | IllegalStateException e) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of("error", "Failed to complete la configuración: " + e.getMessage()));
        }
    }
}

