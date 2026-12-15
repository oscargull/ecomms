package com.ecomms.app.notification.repository;

import com.ecomms.app.notification.model.UserToken;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

/**
 * Repository para tokens FCM de users
 */
@Repository
public interface UserTokenRepository extends JpaRepository<UserToken, UUID> {

    /**
     * Busca un token por su valor FCM
     */
    Optional<UserToken> findByFcmToken(String fcmToken);

    /**
     * Busca all los tokens actives de un user
     */
    List<UserToken> findByUserIdAndIsActive(Integer userId, Boolean isActive);

    /**
     * Obtiene all los tokens actives de un user
     */
    @Query("SELECT ut FROM UserToken ut WHERE ut.userId = :userId AND ut.isActive = true")
    List<UserToken> findActiveUserTokens(@Param("userId") Integer userId);

    /**
     * Elimina all los tokens de un user (logout)
     */
    void deleteByUserId(Integer userId);

    /**
     * Desactiva other tokens de un user (mantiene el token actual active)
     */
    @Modifying
    @Query("UPDATE UserToken ut SET ut.isActive = false WHERE ut.userId = :userId AND ut.fcmToken != :currentToken")
    void deactivateOtherTokens(@Param("userId") Integer userId, @Param("currentToken") String currentToken);
}

