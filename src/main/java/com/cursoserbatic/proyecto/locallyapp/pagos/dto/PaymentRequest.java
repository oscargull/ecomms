package com.cursoserbatic.proyecto.locallyapp.pagos.dto;

import lombok.Data;
import java.math.BigDecimal;

/**
 * TODO: Agregar validaciones si es necesario
 */
@Data
public class PaymentRequest {
    private String userId;
    private String productId;
    private BigDecimal amount;
    private String userAddress;
}
