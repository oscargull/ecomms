package com.cursoserbatic.proyecto.locallyapp.usuario.repository;

import java.util.Optional;

import com.cursoserbatic.proyecto.locallyapp.usuario.model.UsuarioEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface UserRepository extends JpaRepository<UsuarioEntity, Integer>{
    Optional<UsuarioEntity> findByUsername(String username);
    Optional<UsuarioEntity> findByEmail(String email);

    /**
     * Cuenta los usuarios con suscripción Amazin Plus activa.
     */
    long countByIsPremiumTrue();
}
