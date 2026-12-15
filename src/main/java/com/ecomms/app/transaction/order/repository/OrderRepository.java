package com.ecomms.app.transaction.order.repository;

import com.ecomms.app.transaction.order.model.OrderEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface OrderRepository extends JpaRepository<OrderEntity, Long> {
    
    List<OrderEntity> findByStatus(OrderEntity.OrderStatus status);
    
    List<OrderEntity> findByBusiness_BusinessId(Long businessId);
    
    List<OrderEntity> findBySupplier_SupplierId(Long supplierId);
}

