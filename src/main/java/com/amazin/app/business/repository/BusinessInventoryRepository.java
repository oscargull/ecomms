package com.amazin.app.business.repository;

import com.amazin.app.business.model.BusinessEntity;
import com.amazin.app.business.model.BusinessInventoryEntity;
import com.amazin.app.product.model.ProductEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface BusinessInventoryRepository extends JpaRepository<BusinessInventoryEntity, Long> {
    boolean existsByBusinessAndProduct(BusinessEntity business, ProductEntity product);
    void deleteByBusinessAndProduct(BusinessEntity business, ProductEntity product);
    long countByProduct(ProductEntity product);
    List<BusinessInventoryEntity> findByBusiness(BusinessEntity business);
    List<BusinessInventoryEntity> findByProduct(ProductEntity product);
    BusinessInventoryEntity findByBusinessAndProduct(BusinessEntity business, ProductEntity product);
    List<BusinessInventoryEntity> findByBusinessAndOnSaleTrue(BusinessEntity business);
}

