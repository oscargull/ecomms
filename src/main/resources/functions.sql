-- Función RPC para búsqueda semántica de productos
-- Acepta TEXT para evitar problemas con Hibernate y hace el cast internamente
CREATE OR REPLACE FUNCTION buscar_productos(
    query_embedding_text TEXT,
    limite INT DEFAULT 5,
    umbral_similitud FLOAT DEFAULT 0.7
)
RETURNS TABLE (
    producto_id BIGINT,
    titulo VARCHAR,
    descripcion TEXT,
    categoria VARCHAR,
    precio NUMERIC,
    url_imagen VARCHAR,
    marca VARCHAR,
    codigo VARCHAR,
    similitud FLOAT
) AS $$
DECLARE
    query_embedding vector(1536);
BEGIN
    -- Convertir el texto a vector
    query_embedding := query_embedding_text::vector(1536);
    
    RETURN QUERY
    SELECT
        p.producto_id,
        p.titulo,
        p.descripcion,
        p.categoria,
        p.precio,
        p.url_imagen,
        p.marca,
        p.codigo,
        1 - (p.embedding <=> query_embedding) AS similitud
    FROM productos p
    WHERE p.activo = TRUE
      AND p.embedding IS NOT NULL
      AND 1 - (p.embedding <=> query_embedding) > umbral_similitud
    ORDER BY p.embedding <=> query_embedding
    LIMIT limite;
END;
$$ LANGUAGE plpgsql;

-- Índice para búsqueda semántica eficiente usando IVFFlat
CREATE INDEX IF NOT EXISTS idx_productos_embedding
ON productos 
USING hnsw (embedding vector_cosine_ops);
