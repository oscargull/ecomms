package com.ecomms.app.customer.model;

import com.ecomms.app.location.dto.LocationDTO;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;

@Component
@Getter
@Setter
@NoArgsConstructor
public class CustomerDTO {
    @JsonProperty("customer_id")
    private Long customerId;

    @JsonProperty("user_id")
    private Long userId;

    private String name;
    private String lastNames;
    private String phone;
    private BigDecimal latitude;
    private BigDecimal longitude;
    private String address;
    private String city;

    @JsonProperty("postal_code")
    private String postalCode;

    private String country;

    private LocationDTO location;
}
