package com.amazin.app.business.model;

import com.amazin.app.location.model.LocationEntity;
import com.amazin.app.user.model.UserEntity;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "businesses")
@Getter @Setter
@NoArgsConstructor
public class BusinessEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "business_id")
    private Long businessId;

    @OneToOne(optional = true)
    @JoinColumn(name = "user_id", nullable = true, unique = true)
    private UserEntity user;

    @Column(name = "name", nullable = false, length = 100, unique = true)
    private String name;

    @Enumerated(EnumType.STRING)
    @Column(name = "type", nullable = false)
    private BusinessType type;

    @OneToOne(cascade = CascadeType.ALL, orphanRemoval = true)
    @JoinColumn(name = "location_id")
    private LocationEntity location;

    /**
     * Radio de delivery en kilómetros para este business.
     * Si es null, se interpreta como que no hay límite explícito desde el punto de vista de prices.
     */
    @Column(name = "delivery_radius_km", precision = 6, scale = 2)
    private BigDecimal deliveryRadiusKm;

    /**
     * Coste extra que se applyá a los orders de customers que estén fuera del radio de delivery.
     * Este importe se sumará a los costes de delivery calculados en el checkout.
     */
    @Column(name = "delivery_extra_cost_outside_radius", precision = 10, scale = 2)
    private BigDecimal deliveryExtraCostOutsideRadius = BigDecimal.ZERO;

    @Column(name = "image_url", length = 500)
    private String imageUrl;

    @Column(precision = 2, scale = 1)
    private BigDecimal rating;

    @Column(name = "total_ratings")
    private Integer totalRatings;

    @Enumerated(EnumType.STRING)
    @Column(name = "price_level")
    private PriceLevel priceLevel;

    @Column(name = "opening_hours", length = 100)
    private String openingHours; // Opening hours (manual scraping)

    /**
     * Porcentaje de comisión específico para este business.
     * Si es null, se applyá la comisión base configurada a nivel de platform.
     */
    @Column(name = "commission_percent", precision = 5, scale = 2)
    private BigDecimal commissionPercent;

    /*@Column(name = "openingHours_entre_semana", length = 100)
    private String openingHoursEntreSemana;

    @Column(name = "openingHours_sabado", length = 100)
    private String openingHoursSabado;

    @Column(name = "openingHours_domingo", length = 100)
    private String openingHoursDomingo;*/

    @Column(length = 20)
    private String phone;

    @Column(name = "website", length = 255)
    private String website;

    @Column(length = 100)
    private String email;

    /*private Integer capacidad;

    @Enumerated(EnumType.STRING)
    private Accessibility accesibilidad;

    @Enumerated(EnumType.STRING)
    private Parking estacionamiento;*/

    @Enumerated(EnumType.STRING)
    private Source source = Source.OSM;

    private Boolean active = true;

    private Boolean verified = true;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    public BusinessEntity(String name, UserEntity user, BusinessType type) {
        this.name = name;
        this.user = user;
        this.type = type;
    }

    public enum BusinessType {
        amenity_restaurant,
        amenity_cafe,
        amenity_bar,
        amenity_pub,
        amenity_fast_food,
        amenity_biergarten,
        amenity_food_court,
        shop_supermarket,
        shop_convenience,
        shop_bakery,
        shop_butcher,
        shop_seafood,
        shop_greengrocer,
        shop_alcohol,
        shop_department_store,
        amenity_school,
        amenity_university,
        amenity_college,
        amenity_kindergarten,
        amenity_library,
        amenity_hospital,
        amenity_clinic,
        amenity_pharmacy,
        amenity_dentist,
        amenity_doctors,
        leisure_fitness_centre,
        leisure_sports_centre,
        amenity_bank,
        amenity_atm,
        amenity_post_office,
        amenity_public_building,
        tourism_hotel,
        tourism_hostel,
        tourism_guest_house,
        tourism_motel,
        office_company,
        office_government,
        office_yes,
        building_yes,
        building_house,
        building_apartments,
        building_residential,
        other
    }

    public enum PriceLevel {
        ECONOMICAL, MODERATE, EXPENSIVE, VERY_EXPENSIVE
    }

    /*public enum Accessibility {
        si, no, parcial
    }

    public enum Parking {
        si, no, pago
    }*/

    public enum Source {
        OSM, USER
    }
}
