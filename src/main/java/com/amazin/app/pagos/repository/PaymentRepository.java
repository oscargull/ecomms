package com.amazin.app.pagos.repository;

import com.amazin.app.pagos.model.Payment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

/**
 * TODO: Agregar métodos de consulta personalizados si son necesarios
 */
@Repository
public interface PaymentRepository extends JpaRepository<Payment, String> {
        
}
