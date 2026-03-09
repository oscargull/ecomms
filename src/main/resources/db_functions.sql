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
-- Nota: Este índice requiere que haya al menos algunos productos con embeddings
-- antes de crearlo. Si tienes menos de 100 productos, considera usar 'lists = 10'
CREATE INDEX IF NOT EXISTS idx_productos_embedding
ON productos 
USING hnsw (embedding vector_cosine_ops);

-- Comentario sobre el índice
COMMENT ON INDEX idx_productos_embedding IS 'Índice IVFFlat para búsqueda semántica eficiente de productos usando embeddings vectoriales';





-- Notificación HTTP cuando un producto de un negocio entra en oferta
-- Requiere la extensión pg_net (net.http_post)
CREATE OR REPLACE FUNCTION notify_offer_start()
RETURNS trigger AS $$
DECLARE
    v_producto_titulo VARCHAR;
BEGIN
    -- Solo disparar cuando en_oferta cambia de FALSE (o NULL) a TRUE
    IF NEW.en_oferta = TRUE AND COALESCE(OLD.en_oferta, FALSE) = FALSE THEN
        -- Obtener información básica del producto
        SELECT p.titulo
        INTO v_producto_titulo
        FROM productos p
        WHERE p.producto_id = NEW.producto_id;

        PERFORM net.http_post(
            url := 'https://oscargull.app.n8n.cloud/webhook-test/4c7d2272-4a92-4988-9597-f4504af9aae3',
            headers := '{"Content-Type":"application/json"}',
            body := jsonb_build_object(
                'inventario_id', NEW.inventario_id,
                'negocio_id', NEW.negocio_id,
                'producto_id', NEW.producto_id,
                'producto_titulo', v_producto_titulo,
                'en_oferta', NEW.en_oferta,
                'precio_venta', NEW.precio_venta,
                'precio_rebajado', NEW.precio_rebajado,
                'changed_at', now()
            )
        );
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger que llama a notify_offer_start cuando cambia en_oferta en negocio_inventario
CREATE TRIGGER on_negocio_inventario_offer_change
AFTER UPDATE OF en_oferta ON negocio_inventario
FOR EACH ROW
EXECUTE FUNCTION notify_offer_start();

