package com.ecomms.app.transaction.purchase.service;

import com.ecomms.app.transaction.purchase.model.PurchaseEntity;

import java.util.List;
import java.util.Optional;

public interface PurchaseServiceInterface {
    PurchaseEntity createPurchase(PurchaseEntity purchase);
    
    PurchaseEntity updatePurchase(Long id, PurchaseEntity purchaseUpdated);
    
    void deletePurchase(Long id);

    List<PurchaseEntity> listPurchases();
    
    List<PurchaseEntity> listByStatus(PurchaseEntity.PurchaseStatus status);
    
    List<PurchaseEntity> listByCustomer(Long customerId);
    
    Optional<PurchaseEntity> getById(Long id);
}

