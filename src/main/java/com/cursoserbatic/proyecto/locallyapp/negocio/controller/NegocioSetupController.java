package com.cursoserbatic.proyecto.locallyapp.negocio.controller;

import com.cursoserbatic.proyecto.locallyapp.negocio.model.NegocioEntity;
import com.cursoserbatic.proyecto.locallyapp.negocio.dto.SetupRequest;
import com.cursoserbatic.proyecto.locallyapp.negocio.service.NegocioService;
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
public class NegocioSetupController {
    
    private final NegocioService negocioService;
    
    /**
     * Obtiene los datos básicos de un negocio para la página de configuración inicial.
     * Endpoint: GET /api/setup/{negocioId}
     */
    @GetMapping("/{negocioId}")
    public ResponseEntity<?> obtenerPaginaConfiguracion(@PathVariable Long negocioId) {
        try {
            // Obtener datos del negocio
            Optional<NegocioEntity> negocioOpt = negocioService.obtenerPorId(negocioId);
            
            if (negocioOpt.isEmpty()) {
                return ResponseEntity.notFound().build();
            }
            
            NegocioEntity negocio = negocioOpt.get();
            
            return ResponseEntity.ok(Map.of(
                "_id", negocio.getNegocioId(),
                "nombre", negocio.getNombre() != null ? negocio.getNombre() : "",
                "email", negocio.getEmail() != null ? negocio.getEmail() : ""
            ));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of("error", "Error al obtener datos del negocio: " + e.getMessage()));
        }
    }
    
    /**
     * Completa la configuración inicial de un negocio creando un usuario y asociándolo al negocio.
     * Endpoint: POST /api/setup/{negocioId}
     */
    @PostMapping("/{negocioId}")
    public ResponseEntity<?> completarConfiguracion(
        @PathVariable Long negocioId,
        @Valid @RequestBody SetupRequest request
    ) {
        try {
            // Verificar que el negocio existe
            Optional<NegocioEntity> negocioOpt = negocioService.obtenerPorId(negocioId);
            if (negocioOpt.isEmpty()) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("error", "Negocio no encontrado"));
            }

            negocioService.completarSetupUsuario(negocioOpt.get(), request);
            
            return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Cuenta configurada exitosamente"
            ));
        } catch (IllegalArgumentException | IllegalStateException e) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of("error", "Error al completar la configuración: " + e.getMessage()));
        }
    }
}

