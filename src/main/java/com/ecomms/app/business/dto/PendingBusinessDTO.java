package com.ecomms.app.business.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PendingBusinessDTO {

    private Long businessId;
    private String name;
    private String type;
    private String city;
    private String address;
    private String email;
    private String phone;
    private String registrationDate;

    /**
     * Comisión que se propondrá al approve el business.
     */
    private Double commissionPercent;
}

