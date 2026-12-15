package com.ecomms.app.customer.repository;

import com.ecomms.app.customer.model.CustomerEntity;
import com.ecomms.app.customer.model.CustomerFavoriteEntity;
import com.ecomms.app.customer.model.CustomerFavoriteId;
import com.ecomms.app.product.model.ProductEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CustomerFavoriteRepository extends JpaRepository<CustomerFavoriteEntity, CustomerFavoriteId> {

    List<CustomerFavoriteEntity> findByCustomer(CustomerEntity customer);

    boolean existsByCustomerAndProduct(CustomerEntity customer, ProductEntity product);

    void deleteByCustomerAndProduct(CustomerEntity customer, ProductEntity product);
}


