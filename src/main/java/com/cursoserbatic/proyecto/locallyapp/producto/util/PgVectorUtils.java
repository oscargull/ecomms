package com.cursoserbatic.proyecto.locallyapp.producto.util;

/**
 * Utility helpers to convert between Java double[] arrays and PostgreSQL pgvector literals.
 */
public final class PgVectorUtils {

    private PgVectorUtils() {
    }

    /**
     * Convierte un literal pgvector (ej: "[0.1, 0.2]") en un array de doubles de Java.
     */
    public static double[] parsear(String vectorLiteral) {
        if (vectorLiteral == null) {
            return null;
        }

        String trimmed = vectorLiteral.trim();
        if (trimmed.isEmpty()) {
            return null;
        }

        if (trimmed.equals("[]")) {
            return new double[0];
        }

        if (trimmed.startsWith("[") && trimmed.endsWith("]")) {
            trimmed = trimmed.substring(1, trimmed.length() - 1);
        }

        if (trimmed.isBlank()) {
            return new double[0];
        }

        String[] tokens = trimmed.split(",");
        double[] result = new double[tokens.length];
        for (int i = 0; i < tokens.length; i++) {
            String token = tokens[i].trim();
            if (token.isEmpty()) {
                result[i] = 0d;
            } else {
                result[i] = Double.parseDouble(token);
            }
        }
        return result;
    }

    /**
     * Convierte un array de doubles de Java en una representación de string literal pgvector.
     */
    public static String formatear(double[] embedding) {
        if (embedding == null) {
            return null;
        }

        if (embedding.length == 0) {
            return "[]";
        }

        StringBuilder sb = new StringBuilder(embedding.length * 10);
        sb.append('[');
        for (int i = 0; i < embedding.length; i++) {
            if (i > 0) {
                sb.append(',');
            }
            double value = embedding[i];
            if (Double.isNaN(value) || Double.isInfinite(value)) {
                throw new IllegalArgumentException("Embedding values must be finite numbers");
            }
            sb.append(value);
        }
        sb.append(']');
        return sb.toString();
    }

    /**
     * Convierte un array de floats de Java en una representación de string literal pgvector.
     * Los arrays de float son preferidos para embeddings (más eficientes en memoria).
     */
    public static String formatear(float[] embedding) {
        if (embedding == null) {
            return null;
        }

        if (embedding.length == 0) {
            return "[]";
        }

        StringBuilder sb = new StringBuilder(embedding.length * 10);
        sb.append('[');
        for (int i = 0; i < embedding.length; i++) {
            if (i > 0) {
                sb.append(',');
            }
            float value = embedding[i];
            if (Float.isNaN(value) || Float.isInfinite(value)) {
                throw new IllegalArgumentException("Embedding values must be finite numbers");
            }
            sb.append(value);
        }
        sb.append(']');
        return sb.toString();
    }

    /**
     * Convierte un array de doubles a formato PostgreSQL vector.
     * Usa formatear() para formato correcto sin espacios: "[0.1,0.2,0.3]"
     */
    public static String toPgVector(double[] embedding) {
        if (embedding == null || embedding.length == 0) {
            return null;
        }
        return formatear(embedding);
    }
}

