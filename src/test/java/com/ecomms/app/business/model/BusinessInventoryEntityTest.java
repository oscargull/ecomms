package com.ecomms.app.business.model;

import com.ecomms.app.product.model.ProductEntity;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;

import static org.junit.jupiter.api.Assertions.assertEquals;

class BusinessInventoryEntityTest {

    @Test
    void offerBeatsStorePriceBeatsCatalogPrice() {
        ProductEntity product = new ProductEntity();
        product.setPrice(new BigDecimal("3.00"));
        BusinessInventoryEntity inventory = new BusinessInventoryEntity();
        inventory.setProduct(product);
        assertEquals(new BigDecimal("3.00"), inventory.currentPrice());

        inventory.setSalePrice(new BigDecimal("2.80"));
        inventory.setDiscountedPrice(new BigDecimal("2.00")); // left over, not on offer
        assertEquals(new BigDecimal("2.80"), inventory.currentPrice());

        inventory.setOnOffer(true);
        assertEquals(new BigDecimal("2.00"), inventory.currentPrice());
    }
}
