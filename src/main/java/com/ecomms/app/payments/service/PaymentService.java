package com.ecomms.app.payments.service;

import com.ecomms.app.payments.model.Payment;
import com.ecomms.app.payments.repository.PaymentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;

/**
 * TODO: Implementar service de payments completo
 * Este service debe handle:
 * - Creación de payments
 * - Verificación de payments
 * - Actualización de status de payments
 * - Integración con blockchain/MetaMask
 */
@Service
@RequiredArgsConstructor
public class PaymentService {

    private final PaymentRepository paymentRepository;


}
