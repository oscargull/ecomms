package com.ecomms.app.supplier.model;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "suppliers")
@Getter @Setter
@NoArgsConstructor
public class SupplierEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "supplier_id")
    private Long supplierId;

    @Column(name = "name", nullable = false, length = 100)
    private String name;

    @Enumerated(EnumType.STRING)
    @Column(name = "type", nullable = false, length = 50)
    private SupplierType type = SupplierType.other;

    @Column(name = "distance_to_zamora", precision = 5, scale = 2)
    private BigDecimal distanceToZamora;

    @Column(name = "address", length = 255)
    private String address;

    @Column(name = "city", length = 100)
    private String city;

    @Column(name = "postal_code", length = 20)
    private String postalCode;

    @Column(name = "country", length = 100)
    private String country;

    @Column(name = "phone", length = 20)
    private String phone;

    @Column(name = "website", length = 255)
    private String website;

    @Column(name = "email", length = 100)
    private String email;

    @Column(name = "contact_name", length = 100)
    private String contactName;

    @Column(name = "effectiveness_index", precision = 3, scale = 2)
    private BigDecimal effectivenessIndex = BigDecimal.valueOf(1.00);

    @Column(name = "shipping_cost_minimum", precision = 8, scale = 2)
    private BigDecimal shippingCostMinimum;

    @Column(name = "shipping_cost_base", precision = 8, scale = 2)
    private BigDecimal shippingCostBase;

    @Column(name = "order_min_price", precision = 8, scale = 2)
    private BigDecimal orderMinPrice;

    @Column(name = "order_min_quantity")
    private Integer orderMinQuantity;

    @Column(name = "average_rating", precision = 3, scale = 2)
    private BigDecimal averageRating = BigDecimal.ZERO;

    @Column(name = "total_ratings")
    private Integer totalRatings = 0;

    @Column(name = "active")
    private Boolean active = true;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    public SupplierEntity(String name) {
        this.name = name;
    }

    public enum SupplierType {
        food,
        beverages,
        cleaning,
        pharmacy,
        perfumery,
        electronics,
        home,
        garden,
        clothing,
        toys,
        other
    }
}

