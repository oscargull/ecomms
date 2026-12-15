package com.ecomms.app.customer.repository;

import com.ecomms.app.customer.model.CustomerEntity;
import com.ecomms.app.user.model.UserEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface CustomerRepository extends JpaRepository<CustomerEntity, Long> {
    @Query("select c.user.username from CustomerEntity c where c.customerId = :id")
    Optional<String> findUsernameByCustomerId(@Param("id") Long id);

    Optional<CustomerEntity> findByUser(UserEntity user);
}
