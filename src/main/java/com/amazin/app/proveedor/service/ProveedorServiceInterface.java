package com.amazin.app.supplier.service;

import com.amazin.app.supplier.model.SupplierEntity;

import java.util.List;
import java.util.Optional;

public interface SupplierServiceInterface {
    
    SupplierEntity createSupplier(SupplierEntity supplier);
    
    SupplierEntity updateSupplier(Long id, SupplierEntity supplierUpdated);
    
    void deleteSupplier(Long id);
    
    List<SupplierEntity> listSuppliers();
    
    List<SupplierEntity> listSuppliersActives();
    
    List<SupplierEntity> listByCity(String city);
    
    Optional<SupplierEntity> getById(Long id);
    
    Optional<SupplierEntity> getByName(String name);
}

