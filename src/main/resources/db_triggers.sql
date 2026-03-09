-- ============================================================================
-- Database Triggers for Notifications
-- ============================================================================
-- These triggers send notifications to N8N webhooks when pedidos are FINALIZADO 
-- or compras are ENTREGADA. N8N then forwards to Spring Boot API for Firebase notifications.
-- 
-- Flow: Database Trigger → N8N Webhook → Spring Boot API → Firebase
-- 
-- N8N workflows should:
-- 1. Receive the webhook with userId, title, body, data
-- 2. Call Spring Boot API: POST http://YOUR_PUBLIC_IP:8080/api/notifications/send-by-user
-- 3. Spring Boot looks up FCM token and sends Firebase notification
-- 
-- Requires: CREATE EXTENSION IF NOT EXISTS pg_net;
-- Note: Update webhook_url in each function to match your N8N webhook URLs
-- ============================================================================

-- Function to notify when pedido is FINALIZADO
CREATE OR REPLACE FUNCTION notify_tienda_on_pedido_finalizado()
RETURNS TRIGGER AS $$
DECLARE
    negocio_user_id INTEGER;
    webhook_url TEXT := 'https://oscargull.app.n8n.cloud/webhook-test/29f7e8e4-f76e-4609-83c6-62b316394793';
BEGIN
    -- Only trigger when estado changes to FINALIZADO
    IF NEW.estado = 'FINALIZADO' AND (OLD.estado IS NULL OR OLD.estado != 'FINALIZADO') THEN
        -- Get the usuario_id from the negocio
        SELECT usuario_id INTO negocio_user_id
        FROM negocios
        WHERE negocio_id = NEW.negocio_id;
        
        -- Solo enviar notificación si el usuario existe
        IF negocio_user_id IS NOT NULL THEN
            -- Llamar al webhook de N8N que luego llamará a Spring Boot API
            PERFORM net.http_post(
                url := webhook_url,
                headers := '{"Content-Type": "application/json"}'::jsonb,
                body := jsonb_build_object(
                    'type', 'pedido_finalizado',
                    'userId', negocio_user_id::text,
                    'title', '✅ Pedido Finalizado',
                    'body', 'El pedido #' || NEW.pedido_id || ' ha sido finalizado. Total: $' || COALESCE(NEW.precio_total::text, '0.00'),
                    'data', jsonb_build_object(
                        'type', 'pedido_finalizado',
                        'pedidoId', NEW.pedido_id::text,
                        'negocioId', NEW.negocio_id::text,
                        'precioTotal', NEW.precio_total::text
                    )
                )
            );
        END IF;
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger for pedidos
DROP TRIGGER IF EXISTS on_pedido_finalizado ON pedidos;
CREATE TRIGGER on_pedido_finalizado
    AFTER UPDATE OF estado ON pedidos
    FOR EACH ROW
    WHEN (NEW.estado = 'FINALIZADO')
    EXECUTE FUNCTION notify_tienda_on_pedido_finalizado();

-- Function to notify tiendas when compra is ENTREGADA
CREATE OR REPLACE FUNCTION notify_tiendas_on_compra_entregada()
RETURNS TRIGGER AS $$
DECLARE
    negocio_record RECORD;
    webhook_url TEXT := 'https://oscargull.app.n8n.cloud/webhook-test/29f7e8e4-f76e-4609-83c6-62b316394793';
BEGIN
    -- Only trigger when estado changes to ENTREGADA
    IF NEW.estado = 'ENTREGADA' AND (OLD.estado IS NULL OR OLD.estado != 'ENTREGADA') THEN
        -- Notify each tienda (negocio) that has items in this compra
        FOR negocio_record IN
            SELECT DISTINCT ci.negocio_id, n.usuario_id
            FROM compra_items ci
            JOIN negocios n ON n.negocio_id = ci.negocio_id
            WHERE ci.compra_id = NEW.compra_id
        LOOP
            -- Solo enviar notificación si el usuario existe
            IF negocio_record.usuario_id IS NOT NULL THEN
                -- Llamar al webhook de N8N que luego llamará a Spring Boot API
                PERFORM net.http_post(
                    url := webhook_url,
                    headers := '{"Content-Type": "application/json"}'::jsonb,
                    body := jsonb_build_object(
                        'type', 'compra_entregada',
                        'userId', negocio_record.usuario_id::text,
                        'title', '🎉 Compra Entregada',
                        'body', 'La compra #' || NEW.compra_id || ' ha sido entregada. Total: $' || COALESCE(NEW.precio_total::text, '0.00'),
                        'data', jsonb_build_object(
                            'type', 'compra_entregada',
                            'compraId', NEW.compra_id::text,
                            'negocioId', negocio_record.negocio_id::text,
                            'precioTotal', NEW.precio_total::text
                        )
                    )
                );
            END IF;
        END LOOP;
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger for compras (notifies tiendas)
DROP TRIGGER IF EXISTS on_compra_entregada ON compras;
CREATE TRIGGER on_compra_entregada
    AFTER UPDATE OF estado ON compras
    FOR EACH ROW
    WHEN (NEW.estado = 'ENTREGADA')
    EXECUTE FUNCTION notify_tiendas_on_compra_entregada();

-- Function to notify cliente when compra is ENTREGADA
CREATE OR REPLACE FUNCTION notify_cliente_on_compra_entregada()
RETURNS TRIGGER AS $$
DECLARE
    cliente_user_id INTEGER;
    webhook_url TEXT := 'https://oscargull.app.n8n.cloud/webhook-test/29f7e8e4-f76e-4609-83c6-62b316394793';
BEGIN
    -- Only trigger when estado changes to ENTREGADA
    IF NEW.estado = 'ENTREGADA' AND (OLD.estado IS NULL OR OLD.estado != 'ENTREGADA') THEN
        -- Get the usuario_id from the cliente
        SELECT c.usuario_id INTO cliente_user_id
        FROM clientes c
        WHERE c.cliente_id = NEW.cliente_id;
        
        -- Solo enviar notificación si el usuario existe
        IF cliente_user_id IS NOT NULL THEN
            -- Llamar al webhook de N8N que luego llamará a Spring Boot API
            PERFORM net.http_post(
                url := webhook_url,
                headers := '{"Content-Type": "application/json"}'::jsonb,
                body := jsonb_build_object(
                    'type', 'compra_entregada_cliente',
                    'userId', cliente_user_id::text,
                    'title', '🎉 ¡Tu compra ha sido entregada!',
                    'body', 'Tu compra #' || NEW.compra_id || ' ha sido entregada. Total: $' || COALESCE(NEW.precio_total::text, '0.00'),
                    'data', jsonb_build_object(
                        'type', 'compra_entregada_cliente',
                        'compraId', NEW.compra_id::text,
                        'clienteId', NEW.cliente_id::text,
                        'precioTotal', NEW.precio_total::text
                    )
                )
            );
        END IF;
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger for compras (notifies cliente)
DROP TRIGGER IF EXISTS on_compra_entregada_cliente ON compras;
CREATE TRIGGER on_compra_entregada_cliente
    AFTER UPDATE OF estado ON compras
    FOR EACH ROW
    WHEN (NEW.estado = 'ENTREGADA')
    EXECUTE FUNCTION notify_cliente_on_compra_entregada();


-- ============================================================================
-- Trigger para notificar cuando un negocio es aprobado por el admin
-- ============================================================================
-- Este trigger envía una notificación a un webhook de N8N cuando un negocio
-- es aprobado (cuando el campo 'verificado' cambia a TRUE).
-- Requiere la extensión pg_net: CREATE EXTENSION IF NOT EXISTS pg_net;
-- ============================================================================

CREATE OR REPLACE FUNCTION notify_negocio_approved()
RETURNS TRIGGER AS $$
DECLARE
  webhook_url TEXT := 'https://oscargull.app.n8n.cloud/webhook-test/e5f0f160-9897-4299-aaa2-adceccdc6ad6';
BEGIN
  -- Solo disparar cuando verificado cambia de FALSE/NULL a TRUE
  IF NEW.verificado = TRUE AND (OLD.verificado IS NULL OR OLD.verificado = FALSE) THEN
    -- Llamar al webhook de N8N
    PERFORM net.http_post(
      url := webhook_url,
      headers := '{"Content-Type": "application/json"}'::jsonb,
      body := jsonb_build_object(
        'type', 'APPROVED',
        'table', 'negocios',
        'id', NEW.negocio_id,
        'nombre', NEW.nombre,
        'email', NEW.email,
        'record', row_to_json(NEW),
        'old_record', row_to_json(OLD)
      )
    );
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Crear el trigger
DROP TRIGGER IF EXISTS on_negocio_approved ON negocios;

CREATE TRIGGER on_negocio_approved
  AFTER UPDATE OF verificado ON negocios
  FOR EACH ROW
  WHEN (NEW.verificado = TRUE AND (OLD.verificado IS NULL OR OLD.verificado = FALSE))
  EXECUTE FUNCTION notify_negocio_approved();

