package com.amazin.app.transaction.order.service;

import com.amazin.app.transaction.order.model.OrderEntity;

import java.util.List;
import java.util.Optional;

public interface OrderServiceInterface {
    
    OrderEntity createOrder(OrderEntity order);
    
    OrderEntity updateOrder(Long id, OrderEntity orderUpdated);
    
    void deleteOrder(Long id);
    
    List<OrderEntity> listOrders();
    
    List<OrderEntity> listByStatus(OrderEntity.OrderStatus status);
    
    List<OrderEntity> listByBusiness(Long businessId);
    
    List<OrderEntity> listBySupplier(Long supplierId);
    
    Optional<OrderEntity> getById(Long id);
}

