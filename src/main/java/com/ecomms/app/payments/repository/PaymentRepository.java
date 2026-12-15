package com.ecomms.app.payments.repository;

import com.ecomms.app.payments.model.Payment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

/**
 * TODO: Add méall de query personalizados si son necesarios
 */
@Repository
public interface PaymentRepository extends JpaRepository<Payment, String> {
        
}
