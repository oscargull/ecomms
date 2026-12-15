package com.ecomms.app.business.service;

import com.ecomms.app.business.model.BusinessEntity;
import com.ecomms.app.business.model.BusinessSuppliersEntity;
import com.ecomms.app.business.repository.BusinessSuppliersRepository;
import com.ecomms.app.business.repository.BusinessRepository;
import com.ecomms.app.supplier.model.SupplierEntity;
import com.ecomms.app.supplier.repository.SupplierRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class BusinessSuppliersService {

    private final BusinessRepository businessRepository;
    private final SupplierRepository supplierRepository;
    private final BusinessSuppliersRepository businessSuppliersRepository;

    public BusinessSuppliersService(BusinessRepository businessRepository,
                                     SupplierRepository supplierRepository,
                                     BusinessSuppliersRepository businessSuppliersRepository) {
        this.businessRepository = businessRepository;
        this.supplierRepository = supplierRepository;
        this.businessSuppliersRepository = businessSuppliersRepository;
    }


    public List<SupplierEntity> getSuppliersByBusiness(Long businessId) {
        BusinessEntity business = businessRepository.findById(businessId)
                .orElseThrow(() -> new IllegalArgumentException("Business no found"));
        return businessSuppliersRepository.findByBusiness(business).stream()
                .map(BusinessSuppliersEntity::getSupplier)
                .collect(Collectors.toList());
    }


    @Transactional
    public void addSupplierToBusiness(Long businessId, Long supplierId) {
        BusinessEntity business = businessRepository.findById(businessId)
                .orElseThrow(() -> new IllegalArgumentException("Business no found"));

        SupplierEntity supplier = supplierRepository.findById(supplierId)
                .orElseThrow(() -> new IllegalArgumentException("Supplier no found"));

        // Avoid duplicates thanks to the unique constraint and this exists check
        if (businessSuppliersRepository.existsByBusinessAndSupplier(business, supplier)) {
            return;
        }

        BusinessSuppliersEntity vinculo = new BusinessSuppliersEntity();
        vinculo.setBusiness(business);
        vinculo.setSupplier(supplier);

        businessSuppliersRepository.save(vinculo);
    }

    @Transactional
    public void deleteSupplierFromBusiness(Long businessId, Long supplierId) {
        BusinessEntity business = businessRepository.findById(businessId)
                .orElseThrow(() -> new IllegalArgumentException("Business no found"));

        SupplierEntity supplier = supplierRepository.findById(supplierId)
                .orElseThrow(() -> new IllegalArgumentException("Supplier no found"));

        businessSuppliersRepository.deleteByBusinessAndSupplier(business, supplier);
    }

    @Transactional(readOnly = true)
    public List<BusinessSuppliersEntity> getSuppliersForBusiness(Long businessId) {
        BusinessEntity business = businessRepository.findById(businessId)
                .orElseThrow(() -> new IllegalArgumentException("Business no found"));

        return businessSuppliersRepository.findByBusiness(business);
    }
}


