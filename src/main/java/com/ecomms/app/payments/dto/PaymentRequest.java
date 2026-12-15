package com.ecomms.app.payments.dto;

import lombok.Data;
import java.math.BigDecimal;

/**
 * TODO: Add validaciones si es necesario
 */
@Data
public class PaymentRequest {
    private String userId;
    private String productId;
    private BigDecimal amount;
    private String userAddress;
}
