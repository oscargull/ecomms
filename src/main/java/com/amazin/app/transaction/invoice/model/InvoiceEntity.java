package com.amazin.app.transaction.invoice.model;

import com.amazin.app.transaction.purchase.model.PurchaseEntity;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "invoices")
@Getter
@Setter
@NoArgsConstructor
public class InvoiceEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "invoice_id")
    private Long invoiceId;

    @OneToOne(optional = false)
    @JoinColumn(name = "purchase_id", nullable = false, unique = true)
    private PurchaseEntity purchase;

    @Column(name = "number", unique = true, length = 60)
    private String number;

    @Column(name = "issue_date")
    private LocalDateTime issueDate;

    @Column(name = "payment_method", length = 50)
    private String paymentMethod;

    @Column(name = "subtotal", precision = 10, scale = 2)
    private BigDecimal subtotal = BigDecimal.ZERO;

    @Column(name = "delivery_cost", precision = 10, scale = 2)
    private BigDecimal deliveryCost = BigDecimal.ZERO;

    @Column(name = "total", precision = 10, scale = 2)
    private BigDecimal total = BigDecimal.ZERO;

    @Column(name = "billing_address", length = 255)
    private String billingAddress;

    @Column(name = "notes", length = 500)
    private String notes;

    @Column(name = "contact_name", length = 120)
    private String contactName;

    @Column(name = "contact_email", length = 120)
    private String contactEmail;

    @Column(name = "contact_phone", length = 40)
    private String contactPhone;

    @OneToMany(mappedBy = "invoice", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<InvoiceLineEntity> lines = new ArrayList<>();
}


