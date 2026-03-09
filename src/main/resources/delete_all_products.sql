-- Script para eliminar todos los productos y sus relaciones
-- Orden de eliminación: primero las tablas dependientes, luego la tabla principal

-- 1. Eliminar favoritos de productos (cliente_favoritos)
delete from cliente_favoritos
where
  producto_id in (
    select
      producto_id
    from
      productos
  );

-- 2. Eliminar factura_lineas que referencian productos
delete from factura_lineas
where
  producto_id in (
    select
      producto_id
    from
      productos
  );

-- 3. Eliminar pedido_items que referencian productos
delete from pedido_items
where
  producto_id in (
    select
      producto_id
    from
      productos
  );

-- 4. Eliminar compra_items que referencian productos
delete from compra_items
where
  producto_id in (
    select
      producto_id
    from
      productos
  );

-- 5. Eliminar inventario de negocios que referencian productos
delete from negocio_inventario
where
  producto_id in (
    select
      producto_id
    from
      productos
  );

-- 6. Finalmente, eliminar todos los productos
delete from productos;


delete from factura_lineas
where
  factura_id in (
    select
      factura_id
    from
      facturas
    where
      compra_id in (
        select
          compra_id
        from
          compras
        where
          cliente_id in (
            select
              cliente_id
            from
              clientes
            where
              usuario_id not in (1, 296, 297, 298)
          )
      )
  );

-- 2. Eliminar factura_lineas de negocios de usuarios a eliminar
delete from factura_lineas
where
  negocio_id in (
    select
      negocio_id
    from
      negocios
    where
      usuario_id not in (1, 296, 297, 298)
  );

-- 3. Eliminar facturas de compras de clientes de usuarios a eliminar
delete from facturas
where
  compra_id in (
    select
      compra_id
    from
      compras
    where
      cliente_id in (
        select
          cliente_id
        from
          clientes
        where
          usuario_id not in (1, 296, 297, 298)
      )
  );

-- 4. Eliminar pedido_items de pedidos de negocios de usuarios a eliminar
delete from pedido_items
where
  pedido_id in (
    select
      pedido_id
    from
      pedidos
    where
      negocio_id in (
        select
          negocio_id
        from
          negocios
        where
          usuario_id not in (1, 296, 297, 298)
      )
  );

-- 5. Eliminar pedidos de negocios de usuarios a eliminar
delete from pedidos
where
  negocio_id in (
    select
      negocio_id
    from
      negocios
    where
      usuario_id not in (1, 296, 297, 298)
  );

-- 6. Eliminar compra_items de compras de clientes de usuarios a eliminar
delete from compra_items
where
  compra_id in (
    select
      compra_id
    from
      compras
    where
      cliente_id in (
        select
          cliente_id
        from
          clientes
        where
          usuario_id not in (1, 296, 297, 298)
      )
  );

-- 7. Eliminar compra_items de negocios de usuarios a eliminar
delete from compra_items
where
  negocio_id in (
    select
      negocio_id
    from
      negocios
    where
      usuario_id not in (1, 296, 297, 298)
  );

-- 8. Eliminar compras de clientes de usuarios a eliminar
delete from compras
where
  cliente_id in (
    select
      cliente_id
    from
      clientes
    where
      usuario_id not in (1, 296, 297, 298)
  );

-- 9. Eliminar favoritos de clientes de usuarios a eliminar
delete from cliente_favoritos
where
  cliente_id in (
    select
      cliente_id
    from
      clientes
    where
      usuario_id not in (1, 296, 297, 298)
  );

-- 10. Eliminar relaciones negocio-clientes de clientes de usuarios a eliminar
delete from negocio_clientes
where
  cliente_id in (
    select
      cliente_id
    from
      clientes
    where
      usuario_id not in (1, 296, 297, 298)
  );

-- 11. Eliminar relaciones negocio-clientes de negocios de usuarios a eliminar
delete from negocio_clientes
where
  negocio_id in (
    select
      negocio_id
    from
      negocios
    where
      usuario_id not in (1, 296, 297, 298)
  );

-- 12. Eliminar inventario de negocios de usuarios a eliminar
delete from negocio_inventario
where
  negocio_id in (
    select
      negocio_id
    from
      negocios
    where
      usuario_id not in (1, 296, 297, 298)
  );

-- 13. Eliminar relaciones negocio-proveedores de negocios de usuarios a eliminar
delete from negocio_proveedores
where
  negocio_id in (
    select
      negocio_id
    from
      negocios
    where
      usuario_id not in (1, 296, 297, 298)
  );

-- 14. Eliminar clientes de usuarios a eliminar
 delete from clientes where usuario_id not in (1, 296, 297, 298);

-- 15. Eliminar negocios de usuarios a eliminar 
delete from negocios where usuario_id not in (1, 296, 297, 298);

-- 16. Eliminar tokens de usuarios a eliminar 
delete from user_tokens where user_id not in (1, 296, 297, 298);

-- 17. Eliminar roles de usuarios a eliminar 
delete from usuario_roles where usuario_id not in (1, 296, 297, 298);

-- 18. Finalmente, eliminar los usuarios 
delete from usuarios where usuario_id not in (1, 296, 297, 298);
