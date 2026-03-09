package com.cursoserbatic.proyecto.locallyapp.producto.util;

import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;
import org.postgresql.util.PGobject;

import java.sql.Array;
import java.sql.SQLException;

// JPA AttributeConverter que mapea embeddings double[] al tipo pgvector de PostgreSQL
@Converter(autoApply = false)
public class PgVectorConverter implements AttributeConverter<double[], Object> {

    @Override
    public Object convertToDatabaseColumn(double[] attribute) {
        if (attribute == null) {
            return null;
        }
        try {
            PGobject vectorObject = new PGobject();
            vectorObject.setType("vector");
            vectorObject.setValue(PgVectorUtils.formatear(attribute));
            return vectorObject;
        } catch (SQLException e) {
            throw new IllegalStateException("Failed to convert embedding to pgvector", e);
        }
    }

    @Override
    public double[] convertToEntityAttribute(Object dbData) {
        if (dbData == null) {
            return null;
        }

        if (dbData instanceof PGobject pgObject) {
            return PgVectorUtils.parsear(pgObject.getValue());
        }

        if (dbData instanceof String literal) {
            return PgVectorUtils.parsear(literal);
        }

        if (dbData instanceof Array sqlArray) {
            try {
                Object arrayObject = sqlArray.getArray();
                if (arrayObject instanceof Double[] wrapperArray) {
                    double[] primitive = new double[wrapperArray.length];
                    for (int i = 0; i < wrapperArray.length; i++) {
                        primitive[i] = wrapperArray[i] != null ? wrapperArray[i] : 0d;
                    }
                    return primitive;
                }
                if (arrayObject instanceof double[] primitiveArray) {
                    return primitiveArray;
                }
            } catch (SQLException e) {
                throw new IllegalStateException("Failed to read embedding SQL array", e);
            }
        }

        throw new IllegalArgumentException("Unsupported pgvector column type: " + dbData.getClass());
    }
}

