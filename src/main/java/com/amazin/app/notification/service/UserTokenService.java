package com.amazin.app.notification.service;

import com.amazin.app.notification.model.UserToken;
import com.amazin.app.notification.repository.UserTokenRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

/**
 * Service para gestionar tokens FCM de users
 * Funciona tanto para customers como para stores (selleres)
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class UserTokenService {

    private final UserTokenRepository userTokenRepository;

    // registra o actualiza un token FCM para un user
    // si el token ya existe, se actualiza con la nueva información
    @Transactional
    public UserToken registerToken(Integer userId, String fcmToken) {
        log.info("Registrando token para user: {}", userId);

        // search si el token ya existe
        Optional<UserToken> existing = userTokenRepository.findByFcmToken(fcmToken);

        if (existing.isPresent()) {
            // update token existing
            UserToken token = existing.get();
            token.setUserId(userId);
            token.setLastUsedAt(LocalDateTime.now());
            token.setIsActive(true);

            UserToken saved = userTokenRepository.save(token);
            log.info("Token updated: id={}", saved.getId());
            return saved;
        } else {
            // create new token
            UserToken token = new UserToken();
            token.setUserId(userId);
            token.setFcmToken(fcmToken);

            UserToken saved = userTokenRepository.save(token);
            log.info("Token created para user: {}", userId);
            return saved;
        }
    }

    // gets el token active de un user (solo uno por user)
    public String getTokenActiveUser(Integer userId) {
        return userTokenRepository.findActiveUserTokens(userId)
                .stream()
                .findFirst()
                .map(UserToken::getFcmToken)
                .orElse(null);
    }

    // gets all los tokens actives de un user (método legacy, mantener para compatibilidad)
    public List<String> getTokensActivesUser(Integer userId) {
        return userTokenRepository.findActiveUserTokens(userId)
                .stream()
                .map(UserToken::getFcmToken)
                .collect(Collectors.toList());
    }

    /**
     * Desactiva un token específico
     */
    @Transactional
    public void deactivateToken(String fcmToken) {
        log.info("Desactivando token: {}", fcmToken);

        userTokenRepository.findByFcmToken(fcmToken).ifPresent(token -> {
            token.setIsActive(false);
            userTokenRepository.save(token);
        });
    }

    /**
     * Desactiva all los tokens de un user (logout)
     */
    @Transactional
    public void deactivateTodosLosTokensUser(Integer userId) {
        log.info("Desactivando all los tokens del user: {}", userId);

        List<UserToken> tokens = userTokenRepository.findByUserIdAndIsActive(userId, true);
        tokens.forEach(token -> token.setIsActive(false));
        userTokenRepository.saveAll(tokens);
    }

    /**
     * Actualiza el timestamp de último uso de un token
     */
    @Transactional
    public void updateUltimoUso(String fcmToken) {
        userTokenRepository.findByFcmToken(fcmToken).ifPresent(token -> {
            token.setLastUsedAt(LocalDateTime.now());
            userTokenRepository.save(token);
        });
    }

    /**
     * Obtiene el número total de tokens actives de un user
     */
    public int getQuantityTokensActives(Integer userId) {
        return userTokenRepository.findActiveUserTokens(userId).size();
    }

    /**
     * Verifica si un user tiene tokens actives
     */
    public boolean hasActiveTokens(Integer userId) {
        return !userTokenRepository.findActiveUserTokens(userId).isEmpty();
    }
}

