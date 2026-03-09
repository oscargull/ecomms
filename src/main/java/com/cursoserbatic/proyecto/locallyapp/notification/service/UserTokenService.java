package com.cursoserbatic.proyecto.locallyapp.notification.service;

import com.cursoserbatic.proyecto.locallyapp.notification.model.UserToken;
import com.cursoserbatic.proyecto.locallyapp.notification.repository.UserTokenRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

/**
 * Servicio para gestionar tokens FCM de usuarios
 * Funciona tanto para clientes como para tiendas (vendedores)
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class UserTokenService {

    private final UserTokenRepository userTokenRepository;

    // registra o actualiza un token FCM para un usuario
    // si el token ya existe, se actualiza con la nueva información
    @Transactional
    public UserToken registrarToken(Integer userId, String fcmToken) {
        log.info("Registrando token para usuario: {}", userId);

        // buscar si el token ya existe
        Optional<UserToken> existing = userTokenRepository.findByFcmToken(fcmToken);

        if (existing.isPresent()) {
            // actualizar token existente
            UserToken token = existing.get();
            token.setUserId(userId);
            token.setLastUsedAt(LocalDateTime.now());
            token.setIsActive(true);

            UserToken saved = userTokenRepository.save(token);
            log.info("Token actualizado: id={}", saved.getId());
            return saved;
        } else {
            // crear nuevo token
            UserToken token = new UserToken();
            token.setUserId(userId);
            token.setFcmToken(fcmToken);

            UserToken saved = userTokenRepository.save(token);
            log.info("Token creado para usuario: {}", userId);
            return saved;
        }
    }

    // obtiene el token activo de un usuario (solo uno por usuario)
    public String obtenerTokenActivoUsuario(Integer userId) {
        return userTokenRepository.findActiveUserTokens(userId)
                .stream()
                .findFirst()
                .map(UserToken::getFcmToken)
                .orElse(null);
    }

    // obtiene todos los tokens activos de un usuario (método legacy, mantener para compatibilidad)
    public List<String> obtenerTokensActivosUsuario(Integer userId) {
        return userTokenRepository.findActiveUserTokens(userId)
                .stream()
                .map(UserToken::getFcmToken)
                .collect(Collectors.toList());
    }

    /**
     * Desactiva un token específico
     */
    @Transactional
    public void desactivarToken(String fcmToken) {
        log.info("Desactivando token: {}", fcmToken);

        userTokenRepository.findByFcmToken(fcmToken).ifPresent(token -> {
            token.setIsActive(false);
            userTokenRepository.save(token);
        });
    }

    /**
     * Desactiva todos los tokens de un usuario (logout)
     */
    @Transactional
    public void desactivarTodosLosTokensUsuario(Integer userId) {
        log.info("Desactivando todos los tokens del usuario: {}", userId);

        List<UserToken> tokens = userTokenRepository.findByUserIdAndIsActive(userId, true);
        tokens.forEach(token -> token.setIsActive(false));
        userTokenRepository.saveAll(tokens);
    }

    /**
     * Actualiza el timestamp de último uso de un token
     */
    @Transactional
    public void actualizarUltimoUso(String fcmToken) {
        userTokenRepository.findByFcmToken(fcmToken).ifPresent(token -> {
            token.setLastUsedAt(LocalDateTime.now());
            userTokenRepository.save(token);
        });
    }

    /**
     * Obtiene el número total de tokens activos de un usuario
     */
    public int obtenerCantidadTokensActivos(Integer userId) {
        return userTokenRepository.findActiveUserTokens(userId).size();
    }

    /**
     * Verifica si un usuario tiene tokens activos
     */
    public boolean tieneTokensActivos(Integer userId) {
        return !userTokenRepository.findActiveUserTokens(userId).isEmpty();
    }
}

