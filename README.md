<p align="center"><img src="docs/logo.png" width="420" alt="E-COMMS"></p>

**English** · [Español](README.es.md)

A gamified ecommerce platform on a real map. Every user can buy and also run a store at a real spot in the city, and each order becomes a delivery you can watch crossing the streets. Spring Boot behind, Angular in front, and Zamora as the board.

![Home: map of Zamora with the stores and four deliveries moving through the streets](docs/home.gif)

It started as a small course project, a plain online shop. The map turned out to be the interesting part, and it grew into a simulated economy underneath.

## Status

| Part | Status |
|---|---|
| Accounts and catalog | works |
| Stores on the map, inventory, offers and suppliers | works |
| Live deliveries on the map | works |
| Store analytics | works |
| Product data from [Open Food Facts](https://world.openfoodfacts.org/) | works |
| Semantic search and chatbot | works |
| Cart, checkout, favorites and the store's customers | works locally; still needs a load test with many users |
| Currency, prices for scanned products, simulated customers | not started, see [To do](#to-do) |

![Store analytics: sales, top products and orders by status](docs/analytics.png)

## How the backend is built

Spring Boot with a layered MVC design. Each domain package (`business/`, `product/`, `transaction/`, `delivery/`...) has its own `controller`, `service`, `repository`, `model` and `dto`, and a request goes through the same steps everywhere:

```mermaid
flowchart LR
  H[Request] --> J[JWT filter]
  J --> S[Rules by role]
  S --> C[Controller<br/>validates the DTO]
  C --> G[Ownership guard]
  G --> V[Service<br/>transaction]
  V --> R[JPA repository]
  R --> P[(PostgreSQL<br/>+ pgvector)]
  V --> M[Mapper] --> D[Response DTO]
```

- There are no sessions. A filter reads the JWT on every request and `SecurityConfig` decides by role which routes are open and to whom.
- The role is not enough: `BusinessOwnershipGuard` checks that the store, order or customer in the URL belongs to you, so one user can't read or change another user's data by changing an id.
- Controllers receive request DTOs checked with Bean Validation, and `GlobalExceptionHandler` turns a failed check into a 400 with the fields that failed.
- Services hold the logic and the transactions. Mappers turn entities into the DTOs that go out, so the API doesn't have to follow the shape of the tables.
- Repositories are Spring Data JPA. Product embeddings live in a pgvector column, which is what semantic search compares against.
- Everything live goes through Redis pub/sub and STOMP over WebSocket: deliveries, notices to stores and the admin dashboard.

## How a delivery works

```mermaid
flowchart TB
  C[Order] --> A[Each store approves its items]
  A --> R{Router service up?}
  R -->|yes| M[Ranked routes]
  R -->|no| O[OSRM]
  M --> D[(Redis<br/>active delivery)]
  O --> D
  D -->|pub/sub| W[WebSocket]
  W --> B[Map in the browser]
```

When the last store approves, the backend works out a route through all of them and stores the delivery in Redis with its start time and duration. The browser gets the whole route once and animates it on its own from those two numbers, so there is no position being sent every second. The durations are compressed: crossing the city takes between 20 and 60 seconds.

What arrives over the WebSocket depends on who is looking. An admin sees every delivery, a user the ones they take part in, and a guest an anonymous version.

## Running it

You need JDK 25, Node 22, Redis and a PostgreSQL with [pgvector](https://github.com/pgvector/pgvector). Create the database and, inside it, the extension:

```sql
CREATE EXTENSION vector;
```

Then the backend. Fill in the passwords in `.env` first; it has to be a file, exporting the variables is not enough.

```sh
git clone https://github.com/oscargull/ecomms.git && cd ecomms
cp .env.example .env
docker compose up -d redis   # if you don't have one already
./mvnw spring-boot:run
```

And the frontend, at `http://localhost:4200`:

```sh
cd src/main/angular
npm ci
npx ng serve
```

The tables and the `admin` user are created on the first start. The log complains about the Firebase credentials, which are only for push notifications. The map starts without stores. You pick the place for yours in My store, but that needs the `poi` table with the shops of the city, and what fills it is the Python repo that is not public yet.

Backend tests, with the database and Redis running:

```sh
./mvnw test
```

## What is where

Backend, in `src/main/java/com/ecomms/app/`:

| Package | What |
|---|---|
| `business/`, `supplier/` | stores, inventory, offers, restocking, statistics |
| `product/` | catalog, Open Food Facts, vector search |
| `transaction/` | customer purchases and orders to suppliers |
| `delivery/` | routes, active deliveries and who can see them |
| `user/`, `customer/`, `common/` | accounts, JWT, who owns which store |
| `chat/`, `ai/` | chatbot and embeddings |
| `notification/` | push through Firebase |

Frontend, in `src/main/angular/src/app/`:

| Path | What |
|---|---|
| `features/` | one folder per page |
| `shared/components/map/maplibre/` | the map: style, store markers and the delivery layer |
| `core/` | API clients, session, cart and the WebSocket |

The scanner is a separate Android app, [ecomms-app](https://github.com/oscargull/ecomms-app). The route service and the simulation are in Python, in a repo that is not public yet.

## To do

The idea for the game side: scan a real product, it lands in your store with a price, you sell it, and with what you earn you open another kind of store somewhere else.

1. Fictional currency, with every movement recorded
2. A price for what you scan: today it only adds the unit
3. Simulated customers, so there is something going on with few players
4. Buying new kinds of store
5. Trading between users

And before that, a load test with many users at once, and frontend tests, where today there is only the one from the Angular template and it fails.

## Built with

Spring Boot, PostgreSQL, Redis, Angular, [Spartan UI](https://www.spartan.ng/) and [MapLibre](https://maplibre.org/). Map by [OpenFreeMap](https://openfreemap.org/), data © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors, routes by [OSRM](https://project-osrm.org/).
