package com.amazin.app.supplier.repository;

import com.amazin.app.supplier.model.SupplierEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface SupplierRepository extends JpaRepository<SupplierEntity, Long> {
    
    List<SupplierEntity> findByActiveTrue();
    
    Optional<SupplierEntity> findByName(String name);
    
    List<SupplierEntity> findByCity(String city);

    List<SupplierEntity> findAll();
}

