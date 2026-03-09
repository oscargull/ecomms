package com.cursoserbatic.proyecto.locallyapp.notification.repository;

import com.cursoserbatic.proyecto.locallyapp.notification.model.UserToken;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

/**
 * Repositorio para tokens FCM de usuarios
 */
@Repository
public interface UserTokenRepository extends JpaRepository<UserToken, UUID> {

    /**
     * Busca un token por su valor FCM
     */
    Optional<UserToken> findByFcmToken(String fcmToken);

    /**
     * Busca todos los tokens activos de un usuario
     */
    List<UserToken> findByUserIdAndIsActive(Integer userId, Boolean isActive);

    /**
     * Obtiene todos los tokens activos de un usuario
     */
    @Query("SELECT ut FROM UserToken ut WHERE ut.userId = :userId AND ut.isActive = true")
    List<UserToken> findActiveUserTokens(@Param("userId") Integer userId);

    /**
     * Elimina todos los tokens de un usuario (logout)
     */
    void deleteByUserId(Integer userId);

    /**
     * Desactiva otros tokens de un usuario (mantiene el token actual activo)
     */
    @Modifying
    @Query("UPDATE UserToken ut SET ut.isActive = false WHERE ut.userId = :userId AND ut.fcmToken != :currentToken")
    void deactivateOtherTokens(@Param("userId") Integer userId, @Param("currentToken") String currentToken);
}

