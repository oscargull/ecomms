package com.ecomms.app.business.model;

import com.ecomms.app.customer.model.CustomerEntity;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Entity
@Table(name = "business_customers")
@Getter
@Setter
@NoArgsConstructor
public class BusinessCustomerEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "business_customer_id")
    private Long businessCustomerId;

    @ManyToOne(optional = false)
    @JoinColumn(name = "business_id", nullable = false)
    private BusinessEntity business;

    @ManyToOne(optional = false)
    @JoinColumn(name = "customer_id", nullable = false)
    private CustomerEntity customer;

    /**
     * Indica si el customer es VIP para este business concreto.
     * Customers VIP no deberían pagar costes extra de delivery para esta store.
     */
    @Column(name = "es_vip", nullable = false)
    private Boolean esVip = Boolean.FALSE;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
}


