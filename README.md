# E-COMMS

**Map-based economic simulation platform.** Stores are nodes, trade routes are edges, and the admin acts as policymaker — running price shocks, delivery disruptions, and counterfactual scenarios against a simulated local economy.

Started as a course e-commerce project (`locallyapp`), became a smart-local-commerce platform, and pivoted into economic simulation on top of the existing codebase. The commerce domain stays as the simulation substrate.

> **Status: pivot in progress.** The commerce layer is real and running; the simulation layer (scenario/shock/snapshot tables, bulk engine, counterfactual views) is being built out. See the Obsidian vault (`Amazin/AMAZIN.md`) for decision history.

## The simulation idea

Two tiers sharing one economic model package (`simcore`):

- **Live tier** — dozens to hundreds of agent-driven users acting through the real app API: WebSocket deliveries, Redis state, map animation. A showcase, not the main act.
- **Bulk tier** — a vectorized Python engine (numpy/polars) running thousands of stores × hundreds of ticks, writing snapshot tables directly to Postgres. Gravity-model demand, price elasticity, (s,S) restock, cost-per-km trade. Counterfactual = run twice with the same seed, diff the snapshots.

Build order: auth migration → scenario/shock/snapshot tables → one shock end-to-end (fuel price → delivery cost → regional prices → map heat layer) → counterfactual diff view → analytics `@Tool`s for the chatbot → forecasting (GBM) + trade-graph GNN, evaluated by "recover the planted elasticity".

## Architecture

### Backend — Spring Boot (`com.ecomms.app`)

PostgreSQL (Supabase or local), Redis, Spring AI, Firebase. Modules:

| Module | Role |
|---|---|
| `business/` | stores: location (OSM-sourced), delivery radius/cost, suppliers, inventory |
| `product/` | catalog with pgvector embedding search (OpenFoodFacts-sourced) |
| `delivery/` | routes + WebSocket tracking (router microservice, OSRM fallback) |
| `transaction/` | purchase and order workflows |
| `user/`, `customer/` | accounts, favorites |
| `notification/` | Firebase push + FCM user tokens |
| `payments/` | payment processing (MetaMask/Ethereum stubs) |
| `chat/`, `ai/` | chatbot + Spring AI embeddings and `@Tool`s |
| `admin/` | platform administration, dashboard, sim endpoints |
| `location/`, `config/`, `common/` | geo primitives, Spring config, auth (JWT), Redis, shared utils |

Security model: JWT auth, two DB roles (ADMIN, USER) plus GUEST derived state; product/business browsing is public.

### Frontend — Angular (`src/main/angular/`)

The current frontend: signals-based state, route guards, feature modules, Spartan UI. Map-centric (delivery routes, trade flows) — the natural surface for simulation output like regional price heat layers.

`src/main/frontend/` is the legacy React app, kept until the Angular migration finishes, then removed.

### Family repos

- **`amazin-ai`** — Python side: router service (route microservice), live-sim agents (AgentAuto), and the bulk simulation engine.
- **`amazin-app`** — Android client: Supabase login, FCM push registration, barcode scanning to add products to a store's inventory.

## Data grounding

Product and price data come from real sources: OpenFoodFacts for the catalog (14 fixed category buckets) and Open Prices for price backfill — Spain catalog first, local Zamora POI data now, worldwide later. No LLM-beautified data.

## Build & run

Backend (requires a `.env`):

```bash
./mvnw spring-boot:run
./mvnw test
./mvnw package -DskipTests
```

Angular frontend:

```bash
cd src/main/angular
npx ng serve     # dev server
npx ng build     # production build
npx tsc --noEmit # type-check
```

External services it expects: router microservice on `:8010` (from `amazin-ai`, OSRM fallback built in) and a PostgreSQL instance (Supabase pooler or local Docker).
