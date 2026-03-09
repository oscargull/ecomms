package com.cursoserbatic.proyecto.locallyapp.pagos.controller;

import com.cursoserbatic.proyecto.locallyapp.pagos.dto.PaymentRequest;
import com.cursoserbatic.proyecto.locallyapp.pagos.dto.PaymentResponse;
import com.cursoserbatic.proyecto.locallyapp.pagos.service.PaymentService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/**
 * TODO: Implementar controlador de pagos completo
 * Este controlador debe exponer endpoints para:
 * - Crear pagos
 * - Verificar pagos
 * - Consultar estado de pagos
 */
@RestController
@RequestMapping("/api/pagos")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
@Slf4j
public class PaymentController {

    private final PaymentService paymentService;

    @Value("${app.ethereum.receiver-address:}")
    private String receiverAddress;

    /**
     * TODO: Implementar creación de pago
     * - Validar request
     * - Crear pago en base de datos
     * - Generar mensaje para firma
     * - Retornar respuesta con datos necesarios para MetaMask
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
     * - Validar firma de transacción
     * - Verificar hash de transacción
     * - Actualizar estado del pago
     * - Integrar con lógica de negocio (generar compra, etc.)
     */


    /*@PostMapping("/verify")
    public ResponseEntity<VerificationResponse> verifyPayment(@RequestBody VerificationRequest request) {
        // TODO: Implementar lógica de verificación
        log.warn("PaymentController.verifyPayment no implementado");
        return ResponseEntity.status(HttpStatus.NOT_IMPLEMENTED)
                .body(new VerificationResponse("Funcionalidad de verificación no implementada"));
    }*/

    /**
     * TODO: Implementar consulta de estado de pago
     * - Buscar pago por ID
    */
}
