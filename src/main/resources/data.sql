INSERT INTO roles (name) VALUES
    ('ADMIN'),
    ('USER'),
    ('CLIENTE'),
    ('VENDEDOR');

-- Insert admin user
INSERT INTO usuarios (nom_usuario, password, email) VALUES
    ('admin', '$2a$10$/u7rb64pulmH75HMRiDmmuhYJIu61yJ0abEhSW.FFBBLQefHENH4W', 'admin@quandaledingle.com');

-- Assign roles to admin user (can have multiple roles)
INSERT INTO usuario_roles (usuario_id, role_id)
SELECT u.usuario_id, r.id
FROM usuarios u
JOIN roles r ON r.name IN ('ADMIN', 'USER')
WHERE u.nom_usuario = 'admin'; 

INSERT INTO service_config (service_name, enabled, last_modified, modified_by, base_url, metadata_json) VALUES
  ('AI_UTILS', TRUE, NOW(), 'system', 'http://localhost:8002',
   '{"description":"Embeddings + embellecimiento de datos","healthPath":"/health"}'),
  ('CHATBOT', TRUE, NOW(), 'system', 'http://localhost:8001',
   '{"provider":"OPENAI","defaultModel":"gpt-4.1-mini"}'),
  ('ROUTER', FALSE, NOW(), 'system', 'http://localhost:5000',
   '{"description":"Optimizador de rutas externo","healthPath":"/health"}');

-- Proveedores iniciales
INSERT INTO proveedores (
    nombre,
    tipo,
    distancia_a_zamora,
    direccion,
    ciudad,
    codigo_postal,
    pais,
    telefono,
    sitio_web,
    email,
    contacto_nombre,
    indice_efectividad,
    costo_envio_minimo,
    costo_envio_base,
    pedido_precio_minimo,
    pedido_cantidad_minima,
    valoracion_promedio,
    total_valoraciones
) VALUES
    ('Supermercados La Despensa', 'alimentacion', 62.50, 'Av. de Salamanca 45', 'Salamanca', '37001', 'España', '+34 923 12 34 56', 'www.ladespensa.es', 'info@ladespensa.es', 'María González', 1.25, 50.00, 4.50, 15.00, 5, 4.60, 128),
    ('Bodegas del Duero', 'bebidas', 28.30, 'Calle del Vino 12', 'Toro', '49800', 'España', '+34 980 69 12 34', 'www.bodegasdelduero.es', 'ventas@bodegasdelduero.es', 'Carlos Martín', 1.15, 40.00, 5.00, 25.00, 3, 4.80, 89),
    ('Limpiezas Profesionales SL', 'limpieza', 85.20, 'Polígono Industrial Norte, Nave 8', 'Valladolid', '47012', 'España', '+34 983 45 67 89', 'www.limpiezaspro.es', 'pedidos@limpiezaspro.es', 'Ana López', 1.10, 35.00, 3.80, 20.00, 4, 4.40, 67),
    ('Farmacia Central León', 'farmacia', 65.80, 'Plaza Mayor 15', 'León', '24001', 'España', '+34 987 23 45 67', 'www.farmaciacentralleon.es', 'info@farmaciacentralleon.es', 'Dr. Javier Ruiz', 1.30, 30.00, 4.20, 10.00, 2, 4.70, 156),
    ('Perfumes Elegance', 'perfumeria', 251.00, 'Gran Vía 78', 'Madrid', '28013', 'España', '+34 91 123 45 67', 'www.perfumeselegance.es', 'clientes@perfumeselegance.es', 'Sofía Martínez', 1.05, 60.00, 6.50, 35.00, 2, 4.50, 234),
    ('TecnoStore Portugal', 'electronica', 132.50, 'Rua do Comércio 123', 'Oporto', '4000-123', 'Portugal', '+351 22 123 4567', 'www.tecno-store.pt', 'ventas@tecno-store.pt', 'João Silva', 1.20, 100.00, 8.00, 50.00, 1, 4.30, 178),
    ('Muebles del Noroeste', 'hogar', 92.40, 'Ctra. Nacional 525, Km 12', 'Benavente', '49600', 'España', '+34 980 63 45 21', 'www.mueblesnoroeste.es', 'info@mueblesnoroeste.es', 'Roberto Díaz', 0.95, 80.00, 7.50, 40.00, 1, 4.20, 45),
    ('Viveros Tierra Fértil', 'jardin', 73.10, 'Camino de las Flores s/n', 'Zamora', '49028', 'España', '+34 980 51 23 45', 'www.viverostierrafertil.es', 'ventas@viverostierrafertil.es', 'Elena Vargas', 1.35, 25.00, 2.50, 15.00, 3, 4.90, 112),
    ('Moda Urbana Braga', 'ropa', 155.80, 'Avenida Central 567', 'Braga', '4700-025', 'Portugal', '+351 253 123 456', 'www.modaurbanabraga.pt', 'contacto@modaurbanabraga.pt', 'Isabel Santos', 1.08, 45.00, 5.50, 30.00, 2, 4.40, 98),
    ('Juguetería Infantil', 'juguetes', 58.90, 'Calle del Comercio 34', 'Salamanca', '37002', 'España', '+34 923 45 67 89', 'www.jugueteriainfantil.es', 'info@jugueteriainfantil.es', 'David Moreno', 1.12, 30.00, 3.90, 20.00, 3, 4.60, 76),
    ('Todo a Cien Express', 'otros', 45.60, 'Av. de la Constitución 89', 'Toro', '49800', 'España', '+34 980 78 90 12', 'www.todoacienexpress.es', 'pedidos@todoacienexpress.es', 'Laura Jiménez', 1.25, 20.00, 2.80, 10.00, 5, 4.10, 134);
