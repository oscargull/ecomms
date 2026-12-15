package com.ecomms.app.user.repository;

import java.util.Optional;

import com.ecomms.app.user.model.UserEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface UserRepository extends JpaRepository<UserEntity, Integer>{
    Optional<UserEntity> findByUsername(String username);
    Optional<UserEntity> findByEmail(String email);

    /**
     * Cuenta los users con suscripción E-COMMS Plus activa.
     */
    long countByIsPremiumTrue();
}
