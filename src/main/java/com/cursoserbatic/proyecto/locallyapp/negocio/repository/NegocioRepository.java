package com.cursoserbatic.proyecto.locallyapp.negocio.repository;

import com.cursoserbatic.proyecto.locallyapp.negocio.model.NegocioEntity;
import com.cursoserbatic.proyecto.locallyapp.usuario.model.UsuarioEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface NegocioRepository extends JpaRepository<NegocioEntity, Long> {
    Optional<NegocioEntity> findByUsuario(UsuarioEntity usuario);
    Optional<NegocioEntity> findByNombre(String nombre);
}

