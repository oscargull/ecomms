package com.cursoserbatic.proyecto.locallyapp.notification.controller;

import com.cursoserbatic.proyecto.locallyapp.notification.dto.UserTokenRequest;
import com.cursoserbatic.proyecto.locallyapp.notification.model.UserToken;
import com.cursoserbatic.proyecto.locallyapp.notification.service.UserTokenService;
import com.cursoserbatic.proyecto.locallyapp.usuario.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * Controlador para gestionar tokens FCM de usuarios
 * Funciona tanto para clientes como para tiendas (vendedores)
 */
@RestController
@RequestMapping("/api/user-tokens")
@RequiredArgsConstructor
@Slf4j
public class UserTokenController {

    private final UserTokenService userTokenService;
    private final UserRepository userRepository;

    /**
     * Registra un token FCM para el usuario autenticado
     * POST /api/user-tokens/register
     * userId es opcional - si no se proporciona, se obtiene del token JWT
     */
    @PostMapping(value = "/register", produces = MediaType.APPLICATION_JSON_VALUE, consumes = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<?> registrarToken(@RequestBody UserTokenRequest request) {
        try {
            // Log para diagnóstico
            Authentication auth = SecurityContextHolder.getContext().getAuthentication();
            log.info("=== Registro de token FCM ===");
            log.info("Authentication: {}", auth != null ? auth.getName() : "null");
            log.info("Request userId: {}", request.getUserId());
            log.info("Request fcmToken: {}", request.getFcmToken() != null ? request.getFcmToken().substring(0, Math.min(20, request.getFcmToken().length())) + "..." : "null");
            
            // Si userId no se proporcionó, obtenerlo del token JWT
            Integer userId = request.getUserId();
            if (userId == null) {
                userId = getCurrentUserId();
                if (userId == null) {
                    log.warn("Usuario no autenticado - Authentication: {}", auth);
                    return ResponseEntity.status(401)
                            .body(Map.of("success", false, "message", "Usuario no autenticado"));
                }
            }

            log.info("Registrando token para usuario: {}", userId);

            // Validaciones
            if (request.getFcmToken() == null || request.getFcmToken().trim().isEmpty()) {
                return ResponseEntity.badRequest()
                        .body(Map.of("success", false, "message", "fcmToken es requerido"));
            }

            UserToken token = userTokenService.registrarToken(
                    userId,
                    request.getFcmToken()
            );

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Token registrado exitosamente");
            response.put("tokenId", token.getId().toString());

            return ResponseEntity.ok()
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(response);

        } catch (Exception e) {
            log.error("Error al registrar token", e);
            return ResponseEntity.status(500)
                    .body(Map.of("success", false, "message", "Error: " + e.getMessage()));
        }
    }

    /**
     * Obtiene todos los tokens activos del usuario autenticado
     * GET /api/user-tokens/my-tokens
     */
    @GetMapping("/my-tokens")
    public ResponseEntity<?> obtenerMisTokens() {
        try {
            Integer userId = getCurrentUserId();
            if (userId == null) {
                return ResponseEntity.status(401)
                        .body(Map.of("success", false, "message", "Usuario no autenticado"));
            }

            List<String> tokens = userTokenService.obtenerTokensActivosUsuario(userId);

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("userId", userId);
            response.put("tokens", tokens);
            response.put("count", tokens.size());

            return ResponseEntity.ok(response);

        } catch (Exception e) {
            log.error("Error al obtener tokens del usuario", e);
            return ResponseEntity.status(500)
                    .body(Map.of("success", false, "message", "Error: " + e.getMessage()));
        }
    }

    /**
     * Desactiva un token específico
     * DELETE /api/user-tokens/deactivate
     */
    @DeleteMapping("/deactivate")
    public ResponseEntity<?> desactivarToken(@RequestParam String fcmToken) {
        try {
            if (fcmToken == null || fcmToken.trim().isEmpty()) {
                return ResponseEntity.badRequest()
                        .body(Map.of("success", false, "message", "fcmToken es requerido"));
            }

            userTokenService.desactivarToken(fcmToken);

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Token desactivado exitosamente");

            return ResponseEntity.ok(response);

        } catch (Exception e) {
            log.error("Error al desactivar token", e);
            return ResponseEntity.status(500)
                    .body(Map.of("success", false, "message", "Error: " + e.getMessage()));
        }
    }

    /**
     * Desactiva todos los tokens del usuario autenticado (logout)
     * DELETE /api/user-tokens/my-tokens
     */
    @DeleteMapping("/my-tokens")
    public ResponseEntity<?> desactivarTodosMisTokens() {
        try {
            Integer userId = getCurrentUserId();
            if (userId == null) {
                return ResponseEntity.status(401)
                        .body(Map.of("success", false, "message", "Usuario no autenticado"));
            }

            userTokenService.desactivarTodosLosTokensUsuario(userId);

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Todos los tokens del usuario desactivados");

            return ResponseEntity.ok(response);

        } catch (Exception e) {
            log.error("Error al desactivar tokens del usuario", e);
            return ResponseEntity.status(500)
                    .body(Map.of("success", false, "message", "Error: " + e.getMessage()));
        }
    }

    /**
     * Verifica si el usuario autenticado tiene tokens activos
     * GET /api/user-tokens/has-tokens
     */
    @GetMapping("/has-tokens")
    public ResponseEntity<?> tieneTokensActivos() {
        try {
            Integer userId = getCurrentUserId();
            if (userId == null) {
                return ResponseEntity.status(401)
                        .body(Map.of("success", false, "message", "Usuario no autenticado"));
            }

            boolean hasTokens = userTokenService.tieneTokensActivos(userId);
            int count = userTokenService.obtenerCantidadTokensActivos(userId);

            Map<String, Object> response = new HashMap<>();
            response.put("userId", userId);
            response.put("hasActiveTokens", hasTokens);
            response.put("activeTokenCount", count);

            return ResponseEntity.ok(response);

        } catch (Exception e) {
            log.error("Error al verificar tokens del usuario", e);
            return ResponseEntity.status(500)
                    .body(Map.of("success", false, "message", "Error: " + e.getMessage()));
        }
    }

    /**
     * Obtiene el ID del usuario autenticado desde el SecurityContext
     */
    private Integer getCurrentUserId() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || auth.getName() == null) {
            return null;
        }

        // Obtener usuario por username
        return userRepository.findByUsername(auth.getName())
                .map(u -> u.getUsuario_id())
                .orElse(null);
    }
}

