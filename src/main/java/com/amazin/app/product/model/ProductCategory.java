package com.amazin.app.product.model;

import java.util.Locale;

public enum ProductCategory {
    BEVERAGES,
    ALCOHOL,
    BAKERY,
    DAIRY,
    PRODUCE,
    MEAT,
    FISH,
    SNACKS,
    SWEETS,
    DRY_GOODS,
    CONDIMENTS,
    READY_MEALS,
    FROZEN,
    OTHER;

    public static ProductCategory fromKey(String key) {
        if (key == null || key.isBlank()) {
            return OTHER;
        }
        try {
            return valueOf(key.trim().toUpperCase(Locale.ROOT));
        } catch (IllegalArgumentException ignored) {
            return OTHER;
        }
    }

    public String key() {
        return name().toLowerCase(Locale.ROOT);
    }
}
