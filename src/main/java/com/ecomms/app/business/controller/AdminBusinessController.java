package com.ecomms.app.business.controller;

import com.ecomms.app.admin.model.PlatformConfigEntity;
import com.ecomms.app.business.dto.PendingBusinessDTO;
import com.ecomms.app.business.dto.SimpleBusinessDTO;
import com.ecomms.app.business.service.AdminBusinessService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin/businesses")
@RequiredArgsConstructor
@Slf4j
public class AdminBusinessController {

    private final AdminBusinessService adminBusinessService;

    @GetMapping
    public List<SimpleBusinessDTO> listBusinesses() {
        return adminBusinessService.listSummaryBusinesses();
    }

    @GetMapping("/pending")
    public List<PendingBusinessDTO> listPending() {
        return adminBusinessService.listPending();
    }

    @PostMapping("/pending/{businessId}/approve")
    public ResponseEntity<?> approvePending(@PathVariable Long businessId) {
        try {
            adminBusinessService.approvePendingBusiness(businessId);
            return ResponseEntity.noContent().build();
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            log.error("Error aprobando business pending {}", businessId, e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "No se pudo approve el business pending"));
        }
    }

    @PostMapping("/pending/{businessId}/reject")
    public ResponseEntity<?> rejectPending(@PathVariable Long businessId) {
        try {
            adminBusinessService.rejectPendingBusiness(businessId);
            return ResponseEntity.noContent().build();
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            log.error("Error rechazando business pending {}", businessId, e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "No se pudo reject el business pending"));
        }
    }

    @PatchMapping("/{businessId}/commission")
    public ResponseEntity<?> updateBusinessCommission(
            @PathVariable Long businessId,
            @RequestBody Map<String, Object> body) {
        try {
            Object raw = body.get("commissionPercent");
            if (raw == null) {
                return ResponseEntity.badRequest()
                        .body(Map.of("error", "commissionPercent es obligatorio"));
            }
            BigDecimal commission = new BigDecimal(raw.toString());
            adminBusinessService.updateBusinessCommission(businessId, commission);
            return ResponseEntity.noContent().build();
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            log.error("Error actualizando comisión de business {}", businessId, e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "No se pudo update la comisión del business"));
        }
    }

    @GetMapping("/config")
    public PlatformConfigEntity getConfiguration() {
        return adminBusinessService.getOrCreateConfiguration();
    }

    @PutMapping("/config")
    public PlatformConfigEntity updateConfiguration(@Valid @RequestBody PlatformConfigEntity body) {
        return adminBusinessService.updateConfig(body);
    }

    /**
     * Punto de integración futuro con n8n para send messages a stores.
     * TODO: Integrar con workflow de n8n (webhook o cola) cuando esté available.
     */
    @PostMapping("/{businessId}/message")
    public ResponseEntity<?> sendMessageBusiness(
            @PathVariable Long businessId,
            @RequestBody(required = false) Map<String, Object> payload) {
        log.info("Request de envío de message a business {}. Payload (placeholder n8n): {}", businessId, payload);
        return ResponseEntity.accepted()
                .body(Map.of("status", "PENDING", "message", "Integración n8n TODO - message encolado lógicamente"));
    }
}

