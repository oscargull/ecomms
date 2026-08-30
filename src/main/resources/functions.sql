-- Función RPC para búsqueda semántica de products
-- Acepta TEXT para evitar problemas con Hibernate y hace el cast internamente
CREATE OR REPLACE FUNCTION search_products(
    query_embedding_text TEXT,
    limit INT DEFAULT 5,
    threshold_similarity FLOAT DEFAULT 0.7
)
RETURNS TABLE (
    product_id BIGINT,
    title VARCHAR,
    description TEXT,
    category VARCHAR,
    price NUMERIC,
    image_url VARCHAR,
    brand VARCHAR,
    code VARCHAR,
    similarity FLOAT
) AS $$
DECLARE
    query_embedding vector(1536);
BEGIN
    -- Convertir el texto a vector
    query_embedding := query_embedding_text::vector(1536);
    
    RETURN QUERY
    SELECT
        p.product_id,
        p.title,
        p.description,
        p.category,
        p.price,
        p.image_url,
        p.brand,
        p.code,
        1 - (p.embedding <=> query_embedding) AS similarity
    FROM products p
    WHERE p.active = TRUE
      AND p.embedding IS NOT NULL
      AND 1 - (p.embedding <=> query_embedding) > threshold_similarity
    ORDER BY p.embedding <=> query_embedding
    LIMIT limit;
END;
$$ LANGUAGE plpgsql;

-- Índice para búsqueda semántica eficiente usando IVFFlat
CREATE INDEX IF NOT EXISTS idx_products_embedding
ON products 
USING hnsw (embedding vector_cosine_ops);
