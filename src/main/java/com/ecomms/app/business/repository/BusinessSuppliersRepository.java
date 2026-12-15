package com.ecomms.app.business.repository;

import com.ecomms.app.business.model.BusinessEntity;
import com.ecomms.app.business.model.BusinessSuppliersEntity;
import com.ecomms.app.supplier.model.SupplierEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface BusinessSuppliersRepository extends JpaRepository<BusinessSuppliersEntity, Long> {

    boolean existsByBusinessAndSupplier(BusinessEntity business, SupplierEntity supplier);

    void deleteByBusinessAndSupplier(BusinessEntity business, SupplierEntity supplier);

    List<BusinessSuppliersEntity> findByBusiness(BusinessEntity business);
}


