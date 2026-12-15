package com.ecomms.app.location.dto;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;

@Getter
@Setter
@NoArgsConstructor
public class LocationDTO {
    private Long id;
    private BigDecimal latitude;
    private BigDecimal longitude;
    private String fullAddress;
    private String city;
    private String status;
    private String postalCode;
    private String country;
    private String neighborhood;
    private String reference;
}

