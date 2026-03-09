package com.cursoserbatic.proyecto.locallyapp.negocio.controller;

import com.cursoserbatic.proyecto.locallyapp.admin.model.PlataformaConfigEntity;
import com.cursoserbatic.proyecto.locallyapp.negocio.dto.NegocioPendienteDTO;
import com.cursoserbatic.proyecto.locallyapp.negocio.dto.NegocioSimpleDTO;
import com.cursoserbatic.proyecto.locallyapp.negocio.service.AdminNegocioService;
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
@RequestMapping("/api/admin/negocios")
@RequiredArgsConstructor
@Slf4j
public class AdminNegocioController {

    private final AdminNegocioService adminNegocioService;

    @GetMapping
    public List<NegocioSimpleDTO> listarNegocios() {
        return adminNegocioService.listarResumenNegocios();
    }

    @GetMapping("/pendientes")
    public List<NegocioPendienteDTO> listarPendientes() {
        return adminNegocioService.listarPendientes();
    }

    @PostMapping("/pendientes/{negocioId}/aprobar")
    public ResponseEntity<?> aprobarPendiente(@PathVariable Long negocioId) {
        try {
            adminNegocioService.aprobarNegocioPendiente(negocioId);
            return ResponseEntity.noContent().build();
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            log.error("Error aprobando negocio pendiente {}", negocioId, e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "No se pudo aprobar el negocio pendiente"));
        }
    }

    @PostMapping("/pendientes/{negocioId}/rechazar")
    public ResponseEntity<?> rechazarPendiente(@PathVariable Long negocioId) {
        try {
            adminNegocioService.rechazarNegocioPendiente(negocioId);
            return ResponseEntity.noContent().build();
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            log.error("Error rechazando negocio pendiente {}", negocioId, e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "No se pudo rechazar el negocio pendiente"));
        }
    }

    @PatchMapping("/{negocioId}/comision")
    public ResponseEntity<?> actualizarComisionNegocio(
            @PathVariable Long negocioId,
            @RequestBody Map<String, Object> body) {
        try {
            Object raw = body.get("commissionPercent");
            if (raw == null) {
                return ResponseEntity.badRequest()
                        .body(Map.of("error", "commissionPercent es obligatorio"));
            }
            BigDecimal commission = new BigDecimal(raw.toString());
            adminNegocioService.actualizarComisionNegocio(negocioId, commission);
            return ResponseEntity.noContent().build();
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            log.error("Error actualizando comisión de negocio {}", negocioId, e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "No se pudo actualizar la comisión del negocio"));
        }
    }

    @GetMapping("/config")
    public PlataformaConfigEntity obtenerConfiguracion() {
        return adminNegocioService.obtenerOCrearConfiguracion();
    }

    @PutMapping("/config")
    public PlataformaConfigEntity actualizarConfiguracion(@Valid @RequestBody PlataformaConfigEntity body) {
        return adminNegocioService.actualizarConfig(body);
    }

    /**
     * Punto de integración futuro con n8n para enviar mensajes a tiendas.
     * TODO: Integrar con workflow de n8n (webhook o cola) cuando esté disponible.
     */
    @PostMapping("/{negocioId}/message")
    public ResponseEntity<?> enviarMensajeNegocio(
            @PathVariable Long negocioId,
            @RequestBody(required = false) Map<String, Object> payload) {
        log.info("Solicitud de envío de mensaje a negocio {}. Payload (placeholder n8n): {}", negocioId, payload);
        return ResponseEntity.accepted()
                .body(Map.of("status", "PENDING", "message", "Integración n8n TODO - mensaje encolado lógicamente"));
    }
}

