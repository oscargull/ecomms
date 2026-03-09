package com.cursoserbatic.proyecto.locallyapp.usuario.repository;

import com.cursoserbatic.proyecto.locallyapp.usuario.model.RoleEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface RoleRepository extends JpaRepository<RoleEntity, Long> {
    
    java.util.Optional<RoleEntity> findByName(String name);
}
