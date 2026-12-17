package com.ecomms.app.business.model;

import com.ecomms.app.product.model.ProductEntity;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import org.hibernate.annotations.UpdateTimestamp;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "business_inventory",
        uniqueConstraints = @UniqueConstraint(name = "uk_business_product", columnNames = {"business_id", "product_id"}))
@Getter @Setter
public class BusinessInventoryEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "inventory_id")
    private Long inventoryId;

    @ManyToOne(optional = false)
    @JoinColumn(name = "business_id", nullable = false)
    private BusinessEntity business;

    @ManyToOne(optional = false)
    @JoinColumn(name = "product_id", nullable = false)
    private ProductEntity product;

    @Column(nullable = false)
    private Integer quantity = 0;

    @Column(name = "min_quantity")
    private Integer minQuantity = 0;

    @Column(name = "sale_price", precision = 10, scale = 2)
    private BigDecimal salePrice;

    @Column(name = "on_sale", nullable = false)
    private boolean onSale = false;

    @Column(name = "en_offer", nullable = false)
    private boolean onOffer = false;

    @Column(name = "discounted_price", precision = 10, scale = 2)
    private BigDecimal discountedPrice;

    @UpdateTimestamp
    @Column(name = "update_date")
    private LocalDateTime updateDate;

    /** What a customer pays today: offer price, else the store's price, else the catalog's. */
    public BigDecimal currentPrice() {
        if (onOffer && discountedPrice != null) return discountedPrice;
        return salePrice != null ? salePrice : product.getPrice();
    }


}

