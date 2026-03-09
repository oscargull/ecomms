SELECT pg_terminate_backend(pid)
FROM pg_stat_activity
WHERE application_name ILIKE '%JDBC%'
  AND state = 'idle';

-- Eliminar clientes en cascada excepto los de id 1, 2 y 3
-- Orden de eliminación (de más dependiente a menos dependiente):

-- 1. Eliminar factura_lineas de facturas de compras de clientes a eliminar
DELETE FROM factura_lineas 
WHERE factura_id IN (
    SELECT factura_id FROM facturas 
    WHERE compra_id IN (
        SELECT compra_id FROM compras 
        WHERE cliente_id NOT IN (1, 7, 8)
    )
);

-- 2. Eliminar facturas de compras de clientes a eliminar
DELETE FROM facturas 
WHERE compra_id IN (
    SELECT compra_id FROM compras 
    WHERE cliente_id NOT IN (1, 7, 8)
);

-- 3. Eliminar compra_items de compras de clientes a eliminar
DELETE FROM compra_items 
WHERE compra_id IN (
    SELECT compra_id FROM compras 
    WHERE cliente_id NOT IN (1, 7, 8)
);

-- 4. Eliminar compras de clientes a eliminar
DELETE FROM compras 
WHERE cliente_id NOT IN (1, 7, 8);

-- 5. Eliminar favoritos de clientes a eliminar
DELETE FROM cliente_favoritos 
WHERE cliente_id NOT IN (1, 7, 8);

-- 6. Eliminar relaciones negocio-clientes de clientes a eliminar
DELETE FROM negocio_clientes 
WHERE cliente_id NOT IN (1, 7, 8);

-- 7. Finalmente, eliminar los clientes
DELETE FROM clientes 
WHERE cliente_id NOT IN (1, 7, 8);

-- ============================================================================
-- Eliminar usuarios en cascada excepto el de id 1
-- Nota: Se eliminan manualmente las dependencias porque la restricción FK puede no tener ON DELETE CASCADE
-- Orden de eliminación (de más dependiente a menos dependiente):
-- ============================================================================

-- 1. Eliminar factura_lineas de facturas de compras de clientes de usuarios a eliminar
DELETE FROM factura_lineas 
WHERE factura_id IN (
    SELECT factura_id FROM facturas 
    WHERE compra_id IN (
        SELECT compra_id FROM compras 
        WHERE cliente_id IN (
            SELECT cliente_id FROM clientes 
            WHERE usuario_id != 1
        )
    )
);

-- 2. Eliminar factura_lineas de negocios de usuarios a eliminar
DELETE FROM factura_lineas 
WHERE negocio_id IN (
    SELECT negocio_id FROM negocios 
    WHERE usuario_id != 1
);

-- 3. Eliminar facturas de compras de clientes de usuarios a eliminar
DELETE FROM facturas 
WHERE compra_id IN (
    SELECT compra_id FROM compras 
    WHERE cliente_id IN (
        SELECT cliente_id FROM clientes 
        WHERE usuario_id != 1
    )
);

-- 4. Eliminar pedido_items de pedidos de negocios de usuarios a eliminar
DELETE FROM pedido_items 
WHERE pedido_id IN (
    SELECT pedido_id FROM pedidos 
    WHERE negocio_id IN (
        SELECT negocio_id FROM negocios 
        WHERE usuario_id != 1
    )
);

-- 5. Eliminar pedidos de negocios de usuarios a eliminar
DELETE FROM pedidos 
WHERE negocio_id IN (
    SELECT negocio_id FROM negocios 
    WHERE usuario_id != 1
);

-- 6. Eliminar compra_items de compras de clientes de usuarios a eliminar
DELETE FROM compra_items 
WHERE compra_id IN (
    SELECT compra_id FROM compras 
    WHERE cliente_id IN (
        SELECT cliente_id FROM clientes 
        WHERE usuario_id != 1
    )
);

-- 7. Eliminar compra_items de negocios de usuarios a eliminar
DELETE FROM compra_items 
WHERE negocio_id IN (
    SELECT negocio_id FROM negocios 
    WHERE usuario_id != 1
);

-- 8. Eliminar compras de clientes de usuarios a eliminar
DELETE FROM compras 
WHERE cliente_id IN (
    SELECT cliente_id FROM clientes 
    WHERE usuario_id != 1
);

-- 9. Eliminar favoritos de clientes de usuarios a eliminar
DELETE FROM cliente_favoritos 
WHERE cliente_id IN (
    SELECT cliente_id FROM clientes 
    WHERE usuario_id != 1
);

-- 10. Eliminar relaciones negocio-clientes de clientes de usuarios a eliminar
DELETE FROM negocio_clientes 
WHERE cliente_id IN (
    SELECT cliente_id FROM clientes 
    WHERE usuario_id != 1
);

-- 11. Eliminar relaciones negocio-clientes de negocios de usuarios a eliminar
DELETE FROM negocio_clientes 
WHERE negocio_id IN (
    SELECT negocio_id FROM negocios 
    WHERE usuario_id != 1
);

-- 12. Eliminar inventario de negocios de usuarios a eliminar
DELETE FROM negocio_inventario 
WHERE negocio_id IN (
    SELECT negocio_id FROM negocios 
    WHERE usuario_id != 1
);

-- 13. Eliminar relaciones negocio-proveedores de negocios de usuarios a eliminar
DELETE FROM negocio_proveedores 
WHERE negocio_id IN (
    SELECT negocio_id FROM negocios 
    WHERE usuario_id != 1
);

-- 14. Eliminar clientes de usuarios a eliminar
DELETE FROM clientes 
WHERE usuario_id != 1;

-- 15. Eliminar negocios de usuarios a eliminar
DELETE FROM negocios 
WHERE usuario_id != 1;

-- 16. Eliminar tokens de usuarios a eliminar
DELETE FROM user_tokens 
WHERE user_id != 1;

-- 17. Eliminar roles de usuarios a eliminar
DELETE FROM usuario_roles 
WHERE usuario_id != 1;

-- 18. Finalmente, eliminar los usuarios
DELETE FROM usuarios 
WHERE usuario_id != 1;