package com.amazin.app.transaction.purchase.repository;

import com.amazin.app.transaction.purchase.model.PurchaseEntity;
import com.amazin.app.transaction.purchase.model.PurchaseItemEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PurchaseItemRepository extends JpaRepository<PurchaseItemEntity, Long> {
    
    List<PurchaseItemEntity> findByPurchase_PurchaseId(Long purchaseId);

    List<PurchaseItemEntity> findByBusiness_BusinessId(Long businessId);

    List<PurchaseItemEntity> findByBusiness_BusinessIdAndApprovedFalse(Long businessId);

    long countByPurchase_PurchaseIdAndApprovedFalse(Long purchaseId);

    long countByBusiness_BusinessId(Long businessId);

    /**
     * Obtiene all las líneas de purchase asociadas a purchases con un determinado status.
     * Este método es útil para cálculos addeds de revenue en el dashboard admin.
     */
    List<PurchaseItemEntity> findByPurchase_Status(PurchaseEntity.PurchaseStatus status);
}

