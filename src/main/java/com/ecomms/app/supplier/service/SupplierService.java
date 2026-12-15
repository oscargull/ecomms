package com.ecomms.app.supplier.service;

import com.ecomms.app.supplier.model.SupplierEntity;
import com.ecomms.app.supplier.model.SupplierDTO;
import com.ecomms.app.supplier.model.SupplierMapper;
import com.ecomms.app.supplier.repository.SupplierRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class SupplierService implements SupplierServiceInterface {

    @Autowired
    private SupplierRepository supplierRepository;

    @Autowired
    private SupplierMapper supplierMapper;

    @Override
    public SupplierEntity createSupplier(SupplierEntity supplier) {
        return supplierRepository.save(supplier);
    }

    @Override
    public SupplierEntity updateSupplier(Long id, SupplierEntity supplierUpdated) {
        Optional<SupplierEntity> supplierExisting = supplierRepository.findById(id);
        if (supplierExisting.isPresent()) {
            SupplierEntity supplier = supplierExisting.get();
            supplierMapper.updateEntity(supplier, supplierUpdated);
            return supplierRepository.save(supplier);
        }
        return null;
    }

    @Override
    public void deleteSupplier(Long id) {
        supplierRepository.deleteById(id);
    }

    @Override
    public List<SupplierEntity> listSuppliers() {
        return supplierRepository.findAll();
    }

    @Override
    public List<SupplierEntity> listSuppliersActives() {
        return supplierRepository.findByActiveTrue();
    }

    @Override
    public List<SupplierEntity> listByCity(String city) {
        return supplierRepository.findByCity(city);
    }

    @Override
    public Optional<SupplierEntity> getById(Long id) {
        return supplierRepository.findById(id);
    }

    @Override
    public Optional<SupplierEntity> getByName(String name) {
        return supplierRepository.findByName(name);
    }

    public SupplierDTO saveSupplier(SupplierDTO supplierDTO) {
        SupplierEntity supplierEntity = supplierMapper.toEntity(supplierDTO);
        SupplierEntity saved = supplierRepository.save(supplierEntity);
        return supplierMapper.toDTO(saved);
    }
}

