package com.amazin.app.cliente.repository;

import com.amazin.app.cliente.model.ClienteEntity;
import com.amazin.app.usuario.model.UsuarioEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface ClienteRepository extends JpaRepository<ClienteEntity, Long> {
    Optional<ClienteEntity> findByUsuario(UsuarioEntity usuario);
}
