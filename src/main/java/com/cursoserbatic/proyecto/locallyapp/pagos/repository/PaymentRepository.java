package com.cursoserbatic.proyecto.locallyapp.pagos.repository;

import com.cursoserbatic.proyecto.locallyapp.pagos.model.Payment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

/**
 * TODO: Agregar métodos de consulta personalizados si son necesarios
 */
@Repository
public interface PaymentRepository extends JpaRepository<Payment, String> {
        
}
