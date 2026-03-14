package com.amazin.app.usuario.repository;

import com.amazin.app.usuario.model.RoleEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface RoleRepository extends JpaRepository<RoleEntity, Long> {
    
    java.util.Optional<RoleEntity> findByName(String name);
}
