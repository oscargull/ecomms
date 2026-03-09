package com.cursoserbatic.proyecto.locallyapp.pagos.service;

import com.cursoserbatic.proyecto.locallyapp.pagos.model.Payment;
import com.cursoserbatic.proyecto.locallyapp.pagos.repository.PaymentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;

/**
 * TODO: Implementar servicio de pagos completo
 * Este servicio debe manejar:
 * - Creación de pagos
 * - Verificación de pagos
 * - Actualización de estado de pagos
 * - Integración con blockchain/MetaMask
 */
@Service
@RequiredArgsConstructor
public class PaymentService {

    private final PaymentRepository paymentRepository;


}
