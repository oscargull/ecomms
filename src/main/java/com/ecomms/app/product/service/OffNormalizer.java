package com.ecomms.app.product.service;

import com.ecomms.app.product.model.ProductCategory;

import java.math.BigDecimal;
import java.util.Arrays;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

public final class OffNormalizer {
    public static final String VERSION = "1";

    private static final Pattern SIMPLE_QUANTITY = Pattern.compile(
            "^(\\d+(?:[.,]\\d+)?)\\s*(kg|g|l|ml|cl)\\b(?:\\s*e)?$",
            Pattern.CASE_INSENSITIVE);
    private static final Pattern LEGAL_BRAND_SUFFIX = Pattern.compile(
            "(?i)\\s*,?\\s*(?:s\\.?a\\.?|s\\.?l\\.?|s\\.?a\\.?s\\.?|s\\.?a\\.?r\\.?l\\.?|b\\.?v\\.?|n\\.?v\\.?|gmbh|a\\.?g\\.?|ltda?\\.?|inc\\.?|llc)$");
    private static final List<String> SPANISH_SHORT_WORDS = List.of(
            "a", "al", "con", "de", "del", "el", "en", "la", "las", "los", "para", "un", "una", "unas", "unos", "y");
    private static final Map<String, ProductCategory> CATEGORY_TAGS = Map.ofEntries(
            Map.entry("en:waters", ProductCategory.BEVERAGES),
            Map.entry("en:fruit-juices", ProductCategory.BEVERAGES),
            Map.entry("en:sodas", ProductCategory.BEVERAGES),
            Map.entry("en:coffees", ProductCategory.BEVERAGES),
            Map.entry("en:teas", ProductCategory.BEVERAGES),
            Map.entry("en:herbal-teas", ProductCategory.BEVERAGES),
            Map.entry("en:plant-based-beverages", ProductCategory.BEVERAGES),
            Map.entry("en:beers", ProductCategory.ALCOHOL),
            Map.entry("en:wines", ProductCategory.ALCOHOL),
            Map.entry("en:liqueurs", ProductCategory.ALCOHOL),
            Map.entry("en:alcoholic-beverages", ProductCategory.ALCOHOL),
            Map.entry("en:breads", ProductCategory.BAKERY),
            Map.entry("en:pastries", ProductCategory.BAKERY),
            Map.entry("en:cakes", ProductCategory.BAKERY),
            Map.entry("en:biscuits", ProductCategory.BAKERY),
            Map.entry("en:breakfast-cereals", ProductCategory.BAKERY),
            Map.entry("en:dairies", ProductCategory.DAIRY),
            Map.entry("en:milks", ProductCategory.DAIRY),
            Map.entry("en:yogurts", ProductCategory.DAIRY),
            Map.entry("en:cheeses", ProductCategory.DAIRY),
            Map.entry("en:butters", ProductCategory.DAIRY),
            Map.entry("en:eggs", ProductCategory.DAIRY),
            Map.entry("en:fruits", ProductCategory.PRODUCE),
            Map.entry("en:vegetables", ProductCategory.PRODUCE),
            Map.entry("en:meats", ProductCategory.MEAT),
            Map.entry("en:poultries", ProductCategory.MEAT),
            Map.entry("en:hams", ProductCategory.MEAT),
            Map.entry("en:meat-analogues", ProductCategory.MEAT),
            Map.entry("en:fishes", ProductCategory.FISH),
            Map.entry("en:seafood", ProductCategory.FISH),
            Map.entry("en:snacks", ProductCategory.SNACKS),
            Map.entry("en:potato-crisps", ProductCategory.SNACKS),
            Map.entry("en:nuts", ProductCategory.SNACKS),
            Map.entry("en:chocolates", ProductCategory.SWEETS),
            Map.entry("en:candies", ProductCategory.SWEETS),
            Map.entry("en:jams", ProductCategory.SWEETS),
            Map.entry("en:honeys", ProductCategory.SWEETS),
            Map.entry("en:pastas", ProductCategory.DRY_GOODS),
            Map.entry("en:rices", ProductCategory.DRY_GOODS),
            Map.entry("en:legumes", ProductCategory.DRY_GOODS),
            Map.entry("en:flours", ProductCategory.DRY_GOODS),
            Map.entry("en:sauces", ProductCategory.CONDIMENTS),
            Map.entry("en:condiments", ProductCategory.CONDIMENTS),
            Map.entry("en:spices", ProductCategory.CONDIMENTS),
            Map.entry("en:salts", ProductCategory.CONDIMENTS),
            Map.entry("en:vinegars", ProductCategory.CONDIMENTS),
            Map.entry("en:sugars", ProductCategory.CONDIMENTS),
            Map.entry("en:meals", ProductCategory.READY_MEALS),
            Map.entry("en:sandwiches", ProductCategory.READY_MEALS),
            Map.entry("en:canned-foods", ProductCategory.READY_MEALS),
            Map.entry("en:soups", ProductCategory.READY_MEALS),
            Map.entry("en:broths", ProductCategory.READY_MEALS),
            Map.entry("en:frozen-foods", ProductCategory.FROZEN),
            Map.entry("en:ice-creams", ProductCategory.FROZEN));

    private OffNormalizer() {
    }

    public static NormalizedOffProduct normalize(Map<String, Object> product) {
        return new NormalizedOffProduct(
                firstText(product.get("product_name_es"), product.get("product_name"), product.get("generic_name")),
                brand(product.get("brands")),
                category(product.get("categories_tags")),
                quantity(product.get("product_quantity"), product.get("product_quantity_unit"), product.get("quantity")));
    }

    private static String firstText(Object... values) {
        return Arrays.stream(values)
                .filter(value -> value != null && !value.toString().isBlank())
                .map(value -> titleCase(value.toString()))
                .findFirst()
                .orElse(null);
    }

    private static String titleCase(String value) {
        String trimmed = value.trim();
        if (!trimmed.equals(trimmed.toUpperCase(Locale.forLanguageTag("es")))) {
            return trimmed;
        }
        String[] words = trimmed.split("\\s+");
        for (int index = 0; index < words.length; index++) {
            String lowerWord = words[index].toLowerCase(Locale.ROOT);
            words[index] = index == 0 || !SPANISH_SHORT_WORDS.contains(lowerWord)
                    ? Character.toUpperCase(words[index].charAt(0)) + words[index].substring(1).toLowerCase(Locale.ROOT)
                    : lowerWord;
        }
        return String.join(" ", words);
    }

    private static String brand(Object value) {
        if (value == null) {
            return null;
        }
        String brand = value.toString().split(",", 2)[0].trim();
        return LEGAL_BRAND_SUFFIX.matcher(brand).replaceFirst("").trim();
    }

    private static ProductCategory category(Object value) {
        if (!(value instanceof List<?> tags)) {
            return ProductCategory.OTHER;
        }
        return tags.reversed().stream()
                .map(Object::toString)
                .map(CATEGORY_TAGS::get)
                .filter(mapped -> mapped != null)
                .findFirst()
                .orElse(ProductCategory.OTHER);
    }

    private static OffQuantity quantity(Object structuredValue, Object structuredUnit, Object rawQuantity) {
        OffQuantity quantity = structuredQuantity(structuredValue, structuredUnit);
        if (quantity != null) {
            return quantity;
        }
        if (rawQuantity == null) {
            return null;
        }
        Matcher matcher = SIMPLE_QUANTITY.matcher(rawQuantity.toString().trim());
        if (!matcher.matches()) {
            return null;
        }
        BigDecimal amount = new BigDecimal(matcher.group(1).replace(',', '.'));
        return normalizeCentilitres(amount, matcher.group(2).toLowerCase(Locale.ROOT));
    }

    private static OffQuantity structuredQuantity(Object value, Object unit) {
        if (value == null || !(unit instanceof String unitText)) {
            return null;
        }
        BigDecimal amount;
        try {
            amount = value instanceof Number number
                    ? new BigDecimal(number.toString())
                    : new BigDecimal(value.toString().trim());
        } catch (NumberFormatException ignored) {
            return null;
        }
        String normalizedUnit = unitText.trim().toLowerCase(Locale.ROOT);
        if (!List.of("kg", "g", "l", "ml", "cl").contains(normalizedUnit)) {
            return null;
        }
        return normalizeCentilitres(amount, normalizedUnit);
    }

    private static OffQuantity normalizeCentilitres(BigDecimal amount, String unit) {
        if ("cl".equals(unit)) {
            amount = amount.movePointRight(1);
            unit = "ml";
        }
        return new OffQuantity(amount, unit);
    }

    public record NormalizedOffProduct(
            String title, String brand, ProductCategory category, OffQuantity quantity) {
    }

    public record OffQuantity(BigDecimal value, String unit) {
    }
}
