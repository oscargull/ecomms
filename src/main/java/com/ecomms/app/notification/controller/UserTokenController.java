package com.ecomms.app.notification.controller;

import com.ecomms.app.notification.dto.UserTokenRequest;
import com.ecomms.app.notification.model.UserToken;
import com.ecomms.app.notification.service.UserTokenService;
import com.ecomms.app.user.repository.UserRepository;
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
 * Controller para gestionar tokens FCM de users
 * Funciona tanto para customers como para stores (selleres)
 */
@RestController
@RequestMapping("/api/user-tokens")
@RequiredArgsConstructor
@Slf4j
public class UserTokenController {

    private final UserTokenService userTokenService;
    private final UserRepository userRepository;

    /**
     * Registra un token FCM para el user authenticated
     * POST /api/user-tokens/register
     * userId es opcional - si no se proporciona, se gets del token JWT
     */
    @PostMapping(value = "/register", produces = MediaType.APPLICATION_JSON_VALUE, consumes = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<?> registerToken(@RequestBody UserTokenRequest request) {
        try {
            // Log para diagnóstico
            Authentication auth = SecurityContextHolder.getContext().getAuthentication();
            log.info("=== Registration de token FCM ===");
            log.info("Authentication: {}", auth != null ? auth.getName() : "null");
            log.info("Request userId: {}", request.getUserId());
            log.info("Request fcmToken: {}", request.getFcmToken() != null ? request.getFcmToken().substring(0, Math.min(20, request.getFcmToken().length())) + "..." : "null");
            
            // Si userId no se proporcionó, getlo del token JWT
            Integer userId = request.getUserId();
            if (userId == null) {
                userId = getCurrentUserId();
                if (userId == null) {
                    log.warn("User no authenticated - Authentication: {}", auth);
                    return ResponseEntity.status(401)
                            .body(Map.of("success", false, "message", "User no authenticated"));
                }
            }

            log.info("Registrando token para user: {}", userId);

            // Validaciones
            if (request.getFcmToken() == null || request.getFcmToken().trim().isEmpty()) {
                return ResponseEntity.badRequest()
                        .body(Map.of("success", false, "message", "fcmToken es requerido"));
            }

            UserToken token = userTokenService.registerToken(
                    userId,
                    request.getFcmToken()
            );

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Token registered successfully");
            response.put("tokenId", token.getId().toString());

            return ResponseEntity.ok()
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(response);

        } catch (Exception e) {
            log.error("Failed to register token", e);
            return ResponseEntity.status(500)
                    .body(Map.of("success", false, "message", "Error: " + e.getMessage()));
        }
    }

    /**
     * Obtiene all los tokens actives del user authenticated
     * GET /api/user-tokens/my-tokens
     */
    @GetMapping("/my-tokens")
    public ResponseEntity<?> getMyTokens() {
        try {
            Integer userId = getCurrentUserId();
            if (userId == null) {
                return ResponseEntity.status(401)
                        .body(Map.of("success", false, "message", "User no authenticated"));
            }

            List<String> tokens = userTokenService.getTokensActivesUser(userId);

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("userId", userId);
            response.put("tokens", tokens);
            response.put("count", tokens.size());

            return ResponseEntity.ok(response);

        } catch (Exception e) {
            log.error("Failed to get tokens del user", e);
            return ResponseEntity.status(500)
                    .body(Map.of("success", false, "message", "Error: " + e.getMessage()));
        }
    }

    /**
     * Desactiva un token específico
     * DELETE /api/user-tokens/deactivate
     */
    @DeleteMapping("/deactivate")
    public ResponseEntity<?> deactivateToken(@RequestParam String fcmToken) {
        try {
            if (fcmToken == null || fcmToken.trim().isEmpty()) {
                return ResponseEntity.badRequest()
                        .body(Map.of("success", false, "message", "fcmToken es requerido"));
            }

            userTokenService.deactivateToken(fcmToken);

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Token deactivated successfully");

            return ResponseEntity.ok(response);

        } catch (Exception e) {
            log.error("Failed to deactivate token", e);
            return ResponseEntity.status(500)
                    .body(Map.of("success", false, "message", "Error: " + e.getMessage()));
        }
    }

    /**
     * Desactiva all los tokens del user authenticated (logout)
     * DELETE /api/user-tokens/my-tokens
     */
    @DeleteMapping("/my-tokens")
    public ResponseEntity<?> deactivateAllMyTokens() {
        try {
            Integer userId = getCurrentUserId();
            if (userId == null) {
                return ResponseEntity.status(401)
                        .body(Map.of("success", false, "message", "User no authenticated"));
            }

            userTokenService.deactivateTodosLosTokensUser(userId);

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Todos los tokens del user deactivateds");

            return ResponseEntity.ok(response);

        } catch (Exception e) {
            log.error("Failed to deactivate tokens del user", e);
            return ResponseEntity.status(500)
                    .body(Map.of("success", false, "message", "Error: " + e.getMessage()));
        }
    }

    /**
     * Verifica si el user authenticated tiene tokens actives
     * GET /api/user-tokens/has-tokens
     */
    @GetMapping("/has-tokens")
    public ResponseEntity<?> hasActiveTokens() {
        try {
            Integer userId = getCurrentUserId();
            if (userId == null) {
                return ResponseEntity.status(401)
                        .body(Map.of("success", false, "message", "User no authenticated"));
            }

            boolean hasTokens = userTokenService.hasActiveTokens(userId);
            int count = userTokenService.getQuantityTokensActives(userId);

            Map<String, Object> response = new HashMap<>();
            response.put("userId", userId);
            response.put("hasActiveTokens", hasTokens);
            response.put("activeTokenCount", count);

            return ResponseEntity.ok(response);

        } catch (Exception e) {
            log.error("Failed to verify tokens del user", e);
            return ResponseEntity.status(500)
                    .body(Map.of("success", false, "message", "Error: " + e.getMessage()));
        }
    }

    /**
     * Obtiene el ID del user authenticated desde el SecurityContext
     */
    private Integer getCurrentUserId() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || auth.getName() == null) {
            return null;
        }

        // Get user por username
        return userRepository.findByUsername(auth.getName())
                .map(u -> u.getUser_id())
                .orElse(null);
    }
}

