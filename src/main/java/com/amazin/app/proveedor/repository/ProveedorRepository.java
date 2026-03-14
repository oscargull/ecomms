package com.amazin.app.proveedor.repository;

import com.amazin.app.proveedor.model.ProveedorEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ProveedorRepository extends JpaRepository<ProveedorEntity, Long> {
    
    List<ProveedorEntity> findByActivoTrue();
    
    Optional<ProveedorEntity> findByNombre(String nombre);
    
    List<ProveedorEntity> findByCiudad(String ciudad);

    List<ProveedorEntity> findAll();
}

