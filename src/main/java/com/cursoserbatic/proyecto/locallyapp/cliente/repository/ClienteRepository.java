package com.cursoserbatic.proyecto.locallyapp.cliente.repository;

import com.cursoserbatic.proyecto.locallyapp.cliente.model.ClienteEntity;
import com.cursoserbatic.proyecto.locallyapp.usuario.model.UsuarioEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface ClienteRepository extends JpaRepository<ClienteEntity, Long> {
    Optional<ClienteEntity> findByUsuario(UsuarioEntity usuario);
}
