<p align="center"><img src="docs/logo.png" width="420" alt="E-COMMS"></p>

[English](README.md) · **Español**

Una plataforma de ecommerce gamificada sobre un mapa real. Cada usuario puede comprar y también llevar una tienda en un sitio real de la ciudad, y cada pedido se convierte en un reparto que ves cruzar las calles. Spring Boot detrás, Angular delante y Zamora como tablero.

![Inicio: mapa de Zamora con las tiendas y cuatro repartos moviéndose por las calles](docs/home.gif)

Empezó como un pequeño proyecto de clase, una tienda online normal. El mapa resultó ser lo interesante, y creció hasta tener una economía simulada por debajo.

## Estado

| Parte | Estado |
|---|---|
| Cuentas y catálogo | funciona |
| Tiendas en el mapa, inventario, ofertas y proveedores | funciona |
| Repartos en vivo en el mapa | funciona |
| Estadísticas de la tienda | funciona |
| Datos de productos de [Open Food Facts](https://world.openfoodfacts.org/) | funciona |
| Búsqueda semántica y chatbot | funciona |
| Carrito, compra, favoritos y clientes de la tienda | funciona en local; falta una prueba de carga con muchos usuarios |
| Moneda, precio para lo escaneado, clientes simulados | sin empezar, ver [Pendiente](#pendiente) |

![Estadísticas de la tienda: ventas, más vendidos y pedidos por estado](docs/analytics.png)

## Cómo está hecho el backend

Spring Boot con un MVC por capas. Cada paquete de dominio (`business/`, `product/`, `transaction/`, `delivery/`...) tiene su `controller`, `service`, `repository`, `model` y `dto`, y una petición pasa por los mismos pasos en todos:

```mermaid
flowchart LR
  H[Petición] --> J[Filtro JWT]
  J --> S[Reglas por rol]
  S --> C[Controller<br/>valida el DTO]
  C --> G[Guard de propiedad]
  G --> V[Service<br/>transacción]
  V --> R[Repositorio JPA]
  R --> P[(PostgreSQL<br/>+ pgvector)]
  V --> M[Mapper] --> D[DTO de respuesta]
```

- No hay sesiones. Un filtro lee el JWT en cada petición y `SecurityConfig` decide por rol qué rutas están abiertas y para quién.
- El rol no basta: `BusinessOwnershipGuard` comprueba que la tienda, el pedido o el cliente de la URL son tuyos, para que nadie lea o cambie lo de otro usuario cambiando un id.
- Los controllers reciben DTOs de entrada validados con Bean Validation, y `GlobalExceptionHandler` convierte un fallo de validación en un 400 con los campos que fallan.
- Los services llevan la lógica y las transacciones. Los mappers pasan las entidades a los DTOs que salen, así la API no tiene que seguir la forma de las tablas.
- Los repositorios son Spring Data JPA. Los embeddings de los productos van en una columna de pgvector, que es contra lo que compara la búsqueda semántica.
- Todo lo que va en vivo pasa por pub/sub de Redis y STOMP sobre WebSocket: los repartos, los avisos a las tiendas y el panel de admin.

## Cómo funciona un reparto

```mermaid
flowchart TB
  C[Pedido] --> A[Cada tienda aprueba lo suyo]
  A --> R{¿Está el servicio de rutas?}
  R -->|sí| M[Rutas puntuadas]
  R -->|no| O[OSRM]
  M --> D[(Redis<br/>reparto activo)]
  O --> D
  D -->|pub/sub| W[WebSocket]
  W --> B[Mapa en el navegador]
```

Cuando aprueba la última tienda, el backend calcula una ruta que pasa por todas y guarda el reparto en Redis con su hora de salida y su duración. El navegador recibe la ruta entera una vez y la anima por su cuenta a partir de esos dos datos, así que nadie manda la posición cada segundo. Las duraciones están comprimidas: cruzar la ciudad lleva entre 20 y 60 segundos.

Lo que llega por el WebSocket depende de quién mira. Un admin ve todos los repartos, un usuario aquellos en los que participa y un invitado una versión anónima.

## Arrancarlo

Hacen falta JDK 25, Node 22, Redis y un PostgreSQL con [pgvector](https://github.com/pgvector/pgvector). Crea la base de datos y, dentro de ella, la extensión:

```sql
CREATE EXTENSION vector;
```

Luego el backend. Rellena antes las contraseñas en `.env`; tiene que ser un fichero, no basta con exportar las variables.

```sh
git clone https://github.com/oscargull/ecomms.git && cd ecomms
cp .env.example .env
docker compose up -d redis   # si no tienes uno ya
./mvnw spring-boot:run
```

Y el frontend, en `http://localhost:4200`:

```sh
cd src/main/angular
npm ci
npx ng serve
```

Las tablas y el usuario `admin` se crean en el primer arranque. El log se queja de las credenciales de Firebase, que solo son para las notificaciones push. El mapa empieza sin tiendas. El sitio de la tuya se elige en Mi tienda, pero para eso hace falta la tabla `poi` con los locales de la ciudad, y la rellena el repo de Python que todavía no es público.

Los tests del backend, con la base de datos y Redis en marcha:

```sh
./mvnw test
```

## Qué hay en cada sitio

Backend, en `src/main/java/com/ecomms/app/`:

| Paquete | Qué |
|---|---|
| `business/`, `supplier/` | tiendas, inventario, ofertas, reposición, estadísticas |
| `product/` | catálogo, Open Food Facts, búsqueda vectorial |
| `transaction/` | compras de clientes y pedidos a proveedores |
| `delivery/` | rutas, repartos activos y quién puede verlos |
| `user/`, `customer/`, `common/` | cuentas, JWT, de quién es cada tienda |
| `chat/`, `ai/` | chatbot y embeddings |
| `notification/` | push con Firebase |

Frontend, en `src/main/angular/src/app/`:

| Ruta | Qué |
|---|---|
| `features/` | una carpeta por página |
| `shared/components/map/maplibre/` | el mapa: estilo, iconos de tienda y la capa de repartos |
| `core/` | clientes de la API, sesión, carrito y el WebSocket |

El escáner es una app de Android aparte, [ecomms-app](https://github.com/oscargull/ecomms-app). El servicio de rutas y la simulación están en Python, en un repo que todavía no es público.

## Pendiente

La idea de la parte de juego: escaneas un producto real, aparece en tu tienda con un precio, lo vendes y con lo que ganas abres otro tipo de tienda en otro sitio.

1. Moneda ficticia, con cada movimiento registrado
2. Precio para lo que escaneas: hoy solo suma la unidad
3. Clientes simulados, para que pase algo aunque haya pocos jugadores
4. Comprar nuevos tipos de tienda
5. Intercambio entre usuarios

Y antes de eso, una prueba de carga con muchos usuarios a la vez, y tests del frontend, donde hoy solo está el de la plantilla de Angular y falla.

## Hecho con

Spring Boot, PostgreSQL, Redis, Angular, [Spartan UI](https://www.spartan.ng/) y [MapLibre](https://maplibre.org/). Mapa de [OpenFreeMap](https://openfreemap.org/), datos © colaboradores de [OpenStreetMap](https://www.openstreetmap.org/copyright), rutas de [OSRM](https://project-osrm.org/).
