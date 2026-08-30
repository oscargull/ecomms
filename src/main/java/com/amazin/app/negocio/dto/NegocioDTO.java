package com.amazin.app.business.dto;

import com.amazin.app.location.dto.LocationDTO;
import com.amazin.app.business.model.BusinessEntity;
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
public class BusinessDTO {
    @JsonProperty("business_id")
    private Long businessId;

    @JsonProperty("user_id")
    private Long userId;

    private String name;
    private BusinessEntity.BusinessType type;
    private BigDecimal latitude;
    private BigDecimal longitude;
    private String address;
    private String city;

    @JsonProperty("postal_code")
    private String postalCode;

    private String country;

    @JsonProperty("image_url")
    private String imageUrl;

    private BigDecimal rating;

    @JsonProperty("total_ratings")
    private Integer totalRatings;

    @JsonProperty("price_level")
    private BusinessEntity.PriceLevel priceLevel;

    private String openingHours; // Opening hours (manual scraping)

    @JsonProperty("delivery_radius_km")
    private BigDecimal deliveryRadiusKm;

    @JsonProperty("delivery_extra_cost_outside_radius")
    private BigDecimal deliveryExtraCostOutsideRadius;


    private String phone;

    @JsonProperty("website")
    private String website;

    private String email;
    private BusinessEntity.Source source;
    private Boolean active;
    private Boolean verified;

    private LocationDTO location;

    @JsonProperty("distance_km")
    private Double distanceKm;
}

