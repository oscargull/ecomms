package com.ecomms.app.product.service;

import com.ecomms.app.product.model.ProductCategory;
import org.junit.jupiter.api.Test;

import java.util.List;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;

class OffNormalizerTest {
    @Test
    void normalizesRealOpenFoodFactsPayload() {
        var normalized = OffNormalizer.normalize(Map.of(
                "product_name", "FIBRA & SÉSAMO",
                "product_name_es", "Pan fibra y sésamo",
                "brands", "Biscuit International NL B.V.",
                "product_quantity", 250,
                "product_quantity_unit", "g",
                "categories_tags", List.of(
                        "en:plant-based-foods-and-beverages",
                        "en:plant-based-foods",
                        "en:cereals-and-potatoes",
                        "en:cereals-and-their-products",
                        "en:breads",
                        "en:rye-breads"),
                "quantity", "250 g"));

        assertThat(normalized.title()).isEqualTo("Pan fibra y sésamo");
        assertThat(normalized.brand()).isEqualTo("Biscuit International NL");
        assertThat(normalized.category()).isEqualTo(ProductCategory.BAKERY);
        assertThat(normalized.quantity().value()).isEqualByComparingTo("250");
        assertThat(normalized.quantity().unit()).isEqualTo("g");
    }

    @Test
    void parsesPackTotalAndRejectsAmbiguousQuantity() {
        var multipack = OffNormalizer.normalize(Map.of(
                "product_name", "PACK DE CERVEZAS Y MALTA",
                "product_quantity", "1500",
                "product_quantity_unit", "ml",
                "quantity", "6 x 25 cl"));
        var noUnit = OffNormalizer.normalize(Map.of("quantity", "330"));
        var fallback = OffNormalizer.normalize(Map.of("quantity", "250 ml e"));

        assertThat(multipack.quantity().value()).isEqualByComparingTo("1500");
        assertThat(multipack.quantity().unit()).isEqualTo("ml");
        assertThat(multipack.title()).isEqualTo("Pack de Cervezas y Malta");
        assertThat(fallback.quantity().value()).isEqualByComparingTo("250");
        assertThat(fallback.quantity().unit()).isEqualTo("ml");
        assertThat(noUnit.quantity()).isNull();
    }
}
