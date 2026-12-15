package com.ecomms.app.payments.dto;

import lombok.Data;
import java.math.BigDecimal;

/**
 * TODO: Add campos adicionales si son necesarios
 */
@Data
public class PaymentResponse {
    private String paymentId;
    private String message;
    private String receiverAddress;
    private BigDecimal amount;
    private String error;

    public PaymentResponse() {
    }

    public PaymentResponse(String error) {
        this.error = error;
    }
}
