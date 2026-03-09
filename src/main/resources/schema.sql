CREATE TABLE IF NOT EXISTS productos (
    producto_id BIGSERIAL PRIMARY KEY,
    titulo VARCHAR(500) NOT NULL,
    precio NUMERIC(10, 2) NOT NULL,
    descripcion TEXT,
    categoria VARCHAR(255),
    url_imagen VARCHAR(500),
    marca VARCHAR(255),
    codigo VARCHAR(50) UNIQUE,
    --energia_kcal NUMERIC(10, 2),
    --grasas NUMERIC(10, 2),
    --carbohidratos NUMERIC(10, 2),
    --proteinas NUMERIC(10, 2),
    embedding VECTOR(1536),
    fuente VARCHAR(20) DEFAULT 'OPENFOODFACTS',
    activo BOOLEAN DEFAULT TRUE,
    fecha_creacion TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    ultima_actualizacion TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS roles (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(50) UNIQUE NOT NULL
);

CREATE TABLE IF NOT EXISTS usuarios (
    usuario_id BIGSERIAL PRIMARY KEY,
    nom_usuario VARCHAR(20) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    nombre VARCHAR(100),
    email VARCHAR(100),
    activo BOOLEAN DEFAULT TRUE,
    is_premium BOOLEAN DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS localizaciones (
    id BIGSERIAL PRIMARY KEY,
    latitud NUMERIC(10, 8),
    longitud NUMERIC(11, 8),
    direccion_completa VARCHAR(255),
    ciudad VARCHAR(100),
    estado VARCHAR(100),
    codigo_postal VARCHAR(20),
    pais VARCHAR(100),
    barrio VARCHAR(120),
    referencia VARCHAR(120),
    fecha_creacion TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    fecha_actualizacion TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS usuario_roles (
    usuario_id BIGINT NOT NULL,
    role_id BIGINT NOT NULL,
    PRIMARY KEY (usuario_id, role_id),
    FOREIGN KEY (usuario_id) REFERENCES usuarios (usuario_id) ON DELETE CASCADE,
    FOREIGN KEY (role_id) REFERENCES roles (id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS plataforma_config (
    config_id BIGSERIAL PRIMARY KEY,
    base_commission_percent NUMERIC(5, 2) DEFAULT 5.00,
    plus_price_per_minute NUMERIC(10, 4) DEFAULT 0.0200
);

CREATE TABLE IF NOT EXISTS ai_config (
    config_id BIGSERIAL PRIMARY KEY,
    embedding_url VARCHAR(255) DEFAULT 'http://localhost:8002',
    embedding_threshold NUMERIC(5, 2) DEFAULT 0.70,
    embedding_max_results INT DEFAULT 10,
    embedding_enabled BOOLEAN DEFAULT TRUE,
    chatbot_provider VARCHAR(32) DEFAULT 'OPENAI',
    chatbot_model VARCHAR(120) DEFAULT 'gpt-4.1-mini',
    chatbot_local_model VARCHAR(120) DEFAULT 'qwen2.5:7b',
    chatbot_temperature NUMERIC(3, 2) DEFAULT 0.70,
    chatbot_max_tokens INT DEFAULT 1024,
    chatbot_enabled BOOLEAN DEFAULT TRUE,
    route_url VARCHAR(255) DEFAULT 'http://localhost:5000',
    route_enabled BOOLEAN DEFAULT FALSE
);

-- Configuración genérica de microservicios internos (AI Utils, Chatbot, Router, etc.)
CREATE TABLE IF NOT EXISTS service_config (
    service_name VARCHAR(64) PRIMARY KEY,
    enabled BOOLEAN NOT NULL DEFAULT TRUE,
    last_modified TIMESTAMPTZ,
    modified_by VARCHAR(100),
    base_url VARCHAR(255),
    metadata_json TEXT
);

CREATE TABLE IF NOT EXISTS clientes (
    cliente_id BIGSERIAL PRIMARY KEY,
    usuario_id BIGINT NOT NULL,
    nombre VARCHAR(100) NOT NULL,
    apellidos VARCHAR(100),
    telefono VARCHAR(20),
    localizacion_id BIGINT,
    fecha_creacion TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    ultima_actualizacion TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    activo BOOLEAN DEFAULT TRUE,
    FOREIGN KEY (usuario_id) REFERENCES usuarios (usuario_id) ON DELETE CASCADE,
    FOREIGN KEY (localizacion_id) REFERENCES localizaciones (id) ON DELETE SET NULL
);

-- Wishlist / favoritos de productos por cliente
CREATE TABLE IF NOT EXISTS cliente_favoritos (
    cliente_id BIGINT NOT NULL,
    producto_id BIGINT NOT NULL,
    fecha_agregado TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (cliente_id, producto_id),
    FOREIGN KEY (cliente_id) REFERENCES clientes (cliente_id) ON DELETE CASCADE,
    FOREIGN KEY (producto_id) REFERENCES productos (producto_id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS negocios (
    negocio_id BIGSERIAL PRIMARY KEY,
    usuario_id BIGINT,
    nombre VARCHAR(100) UNIQUE NOT NULL,
    localizacion_id BIGINT,
    tipo TEXT CHECK (
        tipo IN (
            'amenity_restaurant', 'amenity_cafe', 'amenity_bar', 'amenity_pub',
            'amenity_fast_food', 'amenity_biergarten', 'amenity_food_court',
            'shop_supermarket', 'shop_convenience', 'shop_bakery', 'shop_butcher',
            'shop_seafood', 'shop_greengrocer', 'shop_alcohol', 'shop_department_store',
            'amenity_school', 'amenity_university', 'amenity_college', 'amenity_kindergarten',
            'amenity_library', 'amenity_hospital', 'amenity_clinic', 'amenity_pharmacy',
            'amenity_dentist', 'amenity_doctors', 'leisure_fitness_centre', 'leisure_sports_centre',
            'amenity_bank', 'amenity_atm', 'amenity_post_office', 'amenity_public_building',
            'tourism_hotel', 'tourism_hostel', 'tourism_guest_house', 'tourism_motel',
            'office_company', 'office_government', 'office_yes',
            'building_yes', 'building_house', 'building_apartments', 'building_residential',
            'other'
        )
    ),
    -- Radio de entrega en kilómetros para este negocio (null = sin límite específico)
    delivery_radius_km NUMERIC(6, 2),
    -- Coste extra a aplicar cuando el cliente está fuera del radio de entrega
    delivery_extra_cost_outside_radius NUMERIC(10, 2) DEFAULT 0.00,
    imagen_url VARCHAR(500),
    rating NUMERIC(2, 1),
    total_ratings INT,
    precio_nivel TEXT CHECK (precio_nivel IN ('ECONOMICO', 'MODERADO', 'CARO', 'MUY_CARO')),
    telefono VARCHAR(20),
    sitio_web VARCHAR(255),
    email VARCHAR(100),
    horario VARCHAR(100),
    -- Porcentaje de comisión específico para este negocio (null = usar comisión base de la plataforma)
    commission_percent NUMERIC(5, 2),
    fuente TEXT CHECK (fuente IN ('OSM', 'USUARIO')) DEFAULT 'OSM',
    fecha_creacion TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    ultima_actualizacion TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    activo BOOLEAN DEFAULT TRUE,
    verificado BOOLEAN DEFAULT TRUE,
    FOREIGN KEY (usuario_id) REFERENCES usuarios (usuario_id) ON DELETE CASCADE,
    FOREIGN KEY (localizacion_id) REFERENCES localizaciones (id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS proveedores (
    proveedor_id BIGSERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    tipo TEXT CHECK (
        tipo IN ('alimentacion', 'bebidas', 'limpieza', 'farmacia', 'perfumeria', 'electronica', 'hogar', 'jardin', 'ropa', 'juguetes', 'otros')
    ),
    distancia_a_zamora NUMERIC(5, 2),
    direccion VARCHAR(255),
    ciudad VARCHAR(100),
    codigo_postal VARCHAR(20),
    pais VARCHAR(100),
    telefono VARCHAR(20),
    sitio_web VARCHAR(255),
    email VARCHAR(100),
    contacto_nombre VARCHAR(100),
    indice_efectividad NUMERIC(3, 2) DEFAULT 1.00,
    costo_envio_minimo NUMERIC(8, 2),
    costo_envio_base NUMERIC(8, 2),
    pedido_precio_minimo NUMERIC(8, 2),
    pedido_cantidad_minima INT,
    valoracion_promedio NUMERIC(3, 2) DEFAULT 0.00,
    total_valoraciones INT DEFAULT 0,
    fecha_creacion TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    ultima_actualizacion TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    activo BOOLEAN DEFAULT TRUE,
    CONSTRAINT uk_proveedor_nombre UNIQUE (nombre)
);

CREATE TABLE IF NOT EXISTS negocio_proveedores (
    negocio_proveedor_id BIGSERIAL PRIMARY KEY,
    negocio_id BIGINT NOT NULL,
    proveedor_id BIGINT NOT NULL,
    FOREIGN KEY (negocio_id) REFERENCES negocios (negocio_id) ON DELETE CASCADE,
    FOREIGN KEY (proveedor_id) REFERENCES proveedores (proveedor_id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS negocio_inventario (
    inventario_id BIGSERIAL PRIMARY KEY,
    negocio_id BIGINT NOT NULL,
    producto_id BIGINT NOT NULL,
    cantidad INT NOT NULL DEFAULT 0,
    en_venta BOOLEAN DEFAULT FALSE,
    en_oferta BOOLEAN DEFAULT FALSE,
    cantidad_minima INT DEFAULT 0,
    precio_venta NUMERIC(10, 2),
    precio_rebajado NUMERIC(10, 2),
    fecha_actualizacion TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (negocio_id) REFERENCES negocios (negocio_id) ON DELETE CASCADE,
    FOREIGN KEY (producto_id) REFERENCES productos (producto_id) ON DELETE CASCADE,
    CONSTRAINT unique_negocio_producto UNIQUE (negocio_id, producto_id)
);

CREATE TABLE IF NOT EXISTS compras (
    compra_id BIGSERIAL PRIMARY KEY,
    cliente_id BIGINT NOT NULL,
    estado TEXT CHECK (
        estado IN ('PENDIENTE', 'CONFIRMADA', 'EN_PREPARACION', 'ENVIADA', 'ENTREGADA', 'CANCELADA')
    ) DEFAULT 'PENDIENTE',
    fecha_compra TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    fecha_entrega_esperada DATE,
    fecha_entrega_real TIMESTAMPTZ,
    precio_total NUMERIC(10, 2) DEFAULT 0.00,
    -- Coste total de entrega para la compra (incluye suplementos fuera de radio)
    delivery_cost NUMERIC(10, 2) DEFAULT 0.00,
    descripcion VARCHAR(500),
    direccion_entrega VARCHAR(255),
    metodo_pago VARCHAR(50),
    contacto_nombre VARCHAR(120),
    contacto_email VARCHAR(120),
    contacto_telefono VARCHAR(40),
    fecha_creacion TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    ultima_actualizacion TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (cliente_id) REFERENCES clientes (cliente_id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS compra_items (
    compra_item_id BIGSERIAL PRIMARY KEY,
    compra_id BIGINT NOT NULL,
    producto_id BIGINT NOT NULL,
    negocio_id BIGINT NOT NULL,
    cantidad INT NOT NULL DEFAULT 1,
    precio_unitario NUMERIC(10, 2) NOT NULL,
    precio_subtotal NUMERIC(10, 2) NOT NULL,
    aprobado BOOLEAN DEFAULT FALSE,
    FOREIGN KEY (compra_id) REFERENCES compras (compra_id) ON DELETE CASCADE,
    FOREIGN KEY (producto_id) REFERENCES productos (producto_id) ON DELETE CASCADE,
    FOREIGN KEY (negocio_id) REFERENCES negocios (negocio_id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS facturas (
    factura_id BIGSERIAL PRIMARY KEY,
    compra_id BIGINT NOT NULL UNIQUE,
    numero VARCHAR(60) NOT NULL UNIQUE,
    fecha_emision TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    metodo_pago VARCHAR(50),
    subtotal NUMERIC(10, 2) DEFAULT 0.00,
    delivery_cost NUMERIC(10, 2) DEFAULT 0.00,
    total NUMERIC(10, 2) DEFAULT 0.00,
    direccion_facturacion VARCHAR(255),
    notas VARCHAR(500),
    contacto_nombre VARCHAR(120),
    contacto_email VARCHAR(120),
    contacto_telefono VARCHAR(40),
    FOREIGN KEY (compra_id) REFERENCES compras (compra_id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS factura_lineas (
    factura_linea_id BIGSERIAL PRIMARY KEY,
    factura_id BIGINT NOT NULL,
    producto_id BIGINT NOT NULL,
    negocio_id BIGINT,
    descripcion VARCHAR(255),
    cantidad INT NOT NULL,
    precio_unitario NUMERIC(10, 2) NOT NULL,
    subtotal NUMERIC(10, 2) NOT NULL,
    FOREIGN KEY (factura_id) REFERENCES facturas (factura_id) ON DELETE CASCADE,
    FOREIGN KEY (producto_id) REFERENCES productos (producto_id) ON DELETE CASCADE,
    FOREIGN KEY (negocio_id) REFERENCES negocios (negocio_id) ON DELETE SET NULL
);

-- Relación clientes-negocios (segmentación y VIP por tienda)
CREATE TABLE IF NOT EXISTS negocio_clientes (
    negocio_cliente_id BIGSERIAL PRIMARY KEY,
    negocio_id BIGINT NOT NULL,
    cliente_id BIGINT NOT NULL,
    es_vip BOOLEAN DEFAULT FALSE,
    fecha_creacion TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    ultima_actualizacion TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (negocio_id) REFERENCES negocios (negocio_id) ON DELETE CASCADE,
    FOREIGN KEY (cliente_id) REFERENCES clientes (cliente_id) ON DELETE CASCADE,
    CONSTRAINT uk_negocio_cliente UNIQUE (negocio_id, cliente_id)
);

CREATE TABLE IF NOT EXISTS pedidos (
    pedido_id BIGSERIAL PRIMARY KEY,
    negocio_id BIGINT NOT NULL,
    proveedor_id BIGINT NOT NULL,
    estado TEXT CHECK (
        estado IN ('PLANIFICADO', 'ENVIADO', 'EN_TRANSITO', 'RECIBIDO', 'FINALIZADO', 'CANCELADO')
    ) DEFAULT 'PLANIFICADO',
    fecha_pedido DATE,
    fecha_entrega_esperada DATE,
    fecha_entrega_real DATE,
    descripcion VARCHAR(500),
    precio_total NUMERIC(10, 2) DEFAULT 0.00,
    tiempo_entrega_estimado INT,
    tiempo_entrega_real INT,
    estado_entrega TEXT CHECK (estado_entrega IN ('PENDING', 'IN_PROGRESS', 'DELIVERED', 'FAILED')) DEFAULT 'PENDING',
    fecha_creacion TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    ultima_actualizacion TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (negocio_id) REFERENCES negocios (negocio_id) ON DELETE CASCADE,
    FOREIGN KEY (proveedor_id) REFERENCES proveedores (proveedor_id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS pedido_items (
    pedido_item_id BIGSERIAL PRIMARY KEY,
    pedido_id BIGINT NOT NULL,
    producto_id BIGINT NOT NULL,
    cantidad INT NOT NULL DEFAULT 1,
    precio_unitario NUMERIC(10, 2) NOT NULL,
    precio_subtotal NUMERIC(10, 2) NOT NULL,
    FOREIGN KEY (pedido_id) REFERENCES pedidos (pedido_id) ON DELETE CASCADE,
    FOREIGN KEY (producto_id) REFERENCES productos (producto_id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_productos_categoria ON productos (categoria);
CREATE INDEX IF NOT EXISTS idx_productos_activo ON productos (activo);
CREATE INDEX IF NOT EXISTS idx_productos_codigo ON productos (codigo);
CREATE INDEX IF NOT EXISTS idx_productos_marca ON productos (marca);

CREATE INDEX IF NOT EXISTS idx_localizaciones_lat_long ON localizaciones (latitud, longitud);

CREATE INDEX IF NOT EXISTS idx_usuario_roles_usuario ON usuario_roles (usuario_id);
CREATE INDEX IF NOT EXISTS idx_usuario_roles_role ON usuario_roles (role_id);

CREATE INDEX IF NOT EXISTS idx_clientes_usuario ON clientes (usuario_id);
CREATE INDEX IF NOT EXISTS idx_clientes_localizacion ON clientes (localizacion_id);

CREATE INDEX IF NOT EXISTS idx_cliente_favoritos_cliente ON cliente_favoritos (cliente_id);
CREATE INDEX IF NOT EXISTS idx_cliente_favoritos_producto ON cliente_favoritos (producto_id);

CREATE INDEX IF NOT EXISTS idx_negocios_usuario ON negocios (usuario_id);
CREATE INDEX IF NOT EXISTS idx_negocios_localizacion ON negocios (localizacion_id);
CREATE INDEX IF NOT EXISTS idx_negocios_tipo ON negocios (tipo);
CREATE INDEX IF NOT EXISTS idx_negocios_rating ON negocios (rating);
CREATE INDEX IF NOT EXISTS idx_negocios_activo ON negocios (activo);

CREATE INDEX IF NOT EXISTS idx_proveedores_distancia ON proveedores (distancia_a_zamora);
CREATE INDEX IF NOT EXISTS idx_proveedores_ciudad ON proveedores (ciudad);
CREATE INDEX IF NOT EXISTS idx_proveedores_activo ON proveedores (activo);

CREATE INDEX IF NOT EXISTS idx_negocio_proveedores_negocio ON negocio_proveedores (negocio_id);
CREATE INDEX IF NOT EXISTS idx_negocio_proveedores_proveedor ON negocio_proveedores (proveedor_id);

CREATE INDEX IF NOT EXISTS idx_negocio_inventario_negocio ON negocio_inventario (negocio_id);
CREATE INDEX IF NOT EXISTS idx_negocio_inventario_producto ON negocio_inventario (producto_id);
CREATE INDEX IF NOT EXISTS idx_negocio_inventario_cantidad_minima ON negocio_inventario (cantidad_minima);

CREATE INDEX IF NOT EXISTS idx_compras_cliente ON compras (cliente_id);
CREATE INDEX IF NOT EXISTS idx_compras_estado ON compras (estado);
CREATE INDEX IF NOT EXISTS idx_compras_fecha_compra ON compras (fecha_compra);

CREATE INDEX IF NOT EXISTS idx_compra_items_compra ON compra_items (compra_id);
CREATE INDEX IF NOT EXISTS idx_compra_items_producto ON compra_items (producto_id);
CREATE INDEX IF NOT EXISTS idx_compra_items_negocio ON compra_items (negocio_id);
CREATE INDEX IF NOT EXISTS idx_compra_items_aprobado ON compra_items (aprobado);
CREATE INDEX IF NOT EXISTS idx_facturas_compra ON facturas (compra_id);
CREATE INDEX IF NOT EXISTS idx_facturas_numero ON facturas (numero);
CREATE INDEX IF NOT EXISTS idx_factura_lineas_factura ON factura_lineas (factura_id);
CREATE INDEX IF NOT EXISTS idx_factura_lineas_producto ON factura_lineas (producto_id);

CREATE INDEX IF NOT EXISTS idx_pedidos_negocio ON pedidos (negocio_id);
CREATE INDEX IF NOT EXISTS idx_pedidos_proveedor ON pedidos (proveedor_id);
CREATE INDEX IF NOT EXISTS idx_pedidos_estado ON pedidos (estado);
CREATE INDEX IF NOT EXISTS idx_pedidos_fecha_pedido ON pedidos (fecha_pedido);
CREATE INDEX IF NOT EXISTS idx_pedidos_estado_entrega ON pedidos (estado_entrega);

CREATE INDEX IF NOT EXISTS idx_pedido_items_pedido ON pedido_items (pedido_id);
CREATE INDEX IF NOT EXISTS idx_pedido_items_producto ON pedido_items (producto_id);

COMMENT ON COLUMN proveedores.indice_efectividad IS '0.0-2.0, 1.0 = promedio';
COMMENT ON COLUMN proveedores.costo_envio_minimo IS 'Mínimo para aplicar envío gratuito';
COMMENT ON COLUMN proveedores.costo_envio_base IS 'Costo fijo de envío si no llega al mínimo';
COMMENT ON COLUMN proveedores.pedido_precio_minimo IS 'Mínimo en dinero para hacer pedido';
COMMENT ON COLUMN proveedores.pedido_cantidad_minima IS 'Mínimo de unidades totales';
COMMENT ON COLUMN pedidos.tiempo_entrega_estimado IS 'Estimated delivery time in seconds';
COMMENT ON COLUMN pedidos.tiempo_entrega_real IS 'Actual delivery time in seconds';

-- Enable pgvector extension for VECTOR type (required by productos.embedding and producto_embeddings.embedding)
--CREATE EXTENSION IF NOT EXISTS vector;

--CREATE TABLE IF NOT EXISTS producto_embeddings (
--    id BIGSERIAL PRIMARY KEY,
--    title TEXT,
--    description TEXT,
--    category TEXT,
--    embedding VECTOR(1536),
--    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
--);

-- Notifications table (for Supabase)
CREATE TABLE notifications (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  data JSONB,
  type TEXT DEFAULT 'general',
  read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- User devices table (for FCM tokens)
CREATE TABLE user_devices (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  fcm_token TEXT NOT NULL,
  device_type TEXT NOT NULL, -- 'android', 'ios', 'web'
  last_used_at TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, fcm_token)
);

-- Enable Row Level Security
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_devices ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can view their own notifications"
  ON notifications FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can manage their own devices"
  ON user_devices FOR ALL
  USING (auth.uid() = user_id);

-- Enable Realtime
ALTER PUBLICATION supabase_realtime ADD TABLE notifications;

-- User tokens table (for Spring Boot FCM token management)
-- Funciona tanto para clientes como para tiendas (vendedores)
CREATE TABLE IF NOT EXISTS user_tokens (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id INTEGER NOT NULL,
    fcm_token VARCHAR(500) NOT NULL UNIQUE,
    device_type VARCHAR(20),
    device_name VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_used_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    is_active BOOLEAN DEFAULT TRUE,
    FOREIGN KEY (user_id) REFERENCES usuarios(usuario_id) ON DELETE CASCADE
);

-- Índices para optimizar búsquedas
CREATE INDEX IF NOT EXISTS idx_user_tokens_user_id ON user_tokens(user_id);
CREATE INDEX IF NOT EXISTS idx_user_tokens_fcm_token ON user_tokens(fcm_token);
CREATE INDEX IF NOT EXISTS idx_user_tokens_active ON user_tokens(is_active);
CREATE INDEX IF NOT EXISTS idx_user_tokens_user_active ON user_tokens(user_id, is_active);

