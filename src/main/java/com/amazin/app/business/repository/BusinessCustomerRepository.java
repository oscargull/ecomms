package com.amazin.app.business.repository;

import com.amazin.app.business.model.BusinessCustomerEntity;
import com.amazin.app.business.model.BusinessEntity;
import com.amazin.app.customer.model.CustomerEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface BusinessCustomerRepository extends JpaRepository<BusinessCustomerEntity, Long> {

    List<BusinessCustomerEntity> findByBusiness(BusinessEntity business);

    Optional<BusinessCustomerEntity> findByBusinessAndCustomer(BusinessEntity business, CustomerEntity customer);
}


