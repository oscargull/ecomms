package com.ecomms.app.payments.controller;

import com.ecomms.app.payments.dto.PaymentRequest;
import com.ecomms.app.payments.dto.PaymentResponse;
import com.ecomms.app.payments.service.PaymentService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/**
 * TODO: Implementar controller de payments completo
 * Este controller debe exponer endpoints para:
 * - Create payments
 * - Verify payments
 * - Get status de payments
 */
@RestController
@RequestMapping("/api/payments")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
@Slf4j
public class PaymentController {

    private final PaymentService paymentService;

    @Value("${app.ethereum.receiver-address:}")
    private String receiverAddress;

    /**
     * TODO: Implementar creación de pago
     * - Validate request
     * - Create pago en database
     * - Generate message para firma
     * - Retornar response con datos necesarios para MetaMask
     */
    @PostMapping("/create")
    public ResponseEntity<PaymentResponse> createPayment(@RequestBody PaymentRequest request) {
        // TODO: Implementar lógica de creación
        log.warn("PaymentController.createPayment no implementado");
        return ResponseEntity.status(HttpStatus.NOT_IMPLEMENTED)
                .body(new PaymentResponse("Funcionalidad de pago no implementada"));
    }

    /**
     * TODO: Implementar verificación de pago
     * - Validate firma de transacción
     * - Verify hash de transacción
     * - Update status del pago
     * - Integrar con lógica de business (generate purchase, etc.)
     */


    /*@PostMapping("/verify")
    public ResponseEntity<VerificationResponse> verifyPayment(@RequestBody VerificationRequest request) {
        // TODO: Implementar lógica de verificación
        log.warn("PaymentController.verifyPayment no implementado");
        return ResponseEntity.status(HttpStatus.NOT_IMPLEMENTED)
                .body(new VerificationResponse("Funcionalidad de verificación no implementada"));
    }*/

    /**
     * TODO: Implementar query de status de pago
     * - Search pago por ID
    */
}
