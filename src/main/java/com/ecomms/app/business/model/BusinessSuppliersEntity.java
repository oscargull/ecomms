package com.ecomms.app.business.model;

import com.ecomms.app.supplier.model.SupplierEntity;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(
    name = "business_suppliers",
    uniqueConstraints = @UniqueConstraint(
        name = "uk_business_supplier",
        columnNames = {"business_id", "supplier_id"}
    )
)
@Getter
@Setter
public class BusinessSuppliersEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "business_supplier_id")
    private Long businessSupplierId;

    @ManyToOne(optional = false)
    @JoinColumn(name = "business_id", nullable = false)
    private BusinessEntity business;

    @ManyToOne(optional = false)
    @JoinColumn(name = "supplier_id", nullable = false)
    private SupplierEntity supplier;
}


