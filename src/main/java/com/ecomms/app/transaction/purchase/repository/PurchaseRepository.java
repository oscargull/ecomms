package com.ecomms.app.transaction.purchase.repository;

import com.ecomms.app.transaction.purchase.model.PurchaseEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PurchaseRepository extends JpaRepository<PurchaseEntity, Long>{

    List<PurchaseEntity> findByStatus(PurchaseEntity.PurchaseStatus status);
    
    List<PurchaseEntity> findByCustomer_CustomerId(Long customerId);

    /** True if the user bought this purchase or owns one of the stores in it. */
    @Query("""
            select count(p) > 0 from PurchaseEntity p
            where p.purchaseId = :purchaseId
              and (p.customer.user.username = :username
                or exists (select 1 from PurchaseItemEntity i
                           where i.purchase = p and i.business.user.username = :username))""")
    boolean isParticipant(@Param("purchaseId") Long purchaseId, @Param("username") String username);

}
