package com.amazin.app.transaction.purchase.repository;

import com.amazin.app.transaction.purchase.model.PurchaseEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PurchaseRepository extends JpaRepository<PurchaseEntity, Long>{

    List<PurchaseEntity> findByStatus(PurchaseEntity.PurchaseStatus status);
    
    List<PurchaseEntity> findByCustomer_CustomerId(Long customerId);

}
