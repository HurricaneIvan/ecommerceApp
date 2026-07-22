# ecom-application — Microservices

The original Spring Boot **monolith** (`src/`, root `pom.xml`) has been decomposed
into independently deployable services. Each service owns its data (database-per-
service) and communicates over HTTP through an API gateway. The React frontend is
unchanged — it still talks to a single origin on `:8080`.

## Architecture

```
                       ┌──────────────────────────┐
  browser  ─────────▶  │  frontend (Vite SPA)     │
                       └────────────┬─────────────┘
                                    │  /api/*  (Vite proxy → :8080)
                                    ▼
                       ┌──────────────────────────┐
                       │  api-gateway   :8080      │  reverse proxy, static routes
                       └───┬──────┬──────┬─────┬───┘
              /api/products│      │      │     │/api/order
                     ┌─────▼──┐ ┌─▼────┐ ┌▼─────┐ ┌▼───────┐
                     │product │ │user  │ │cart  │ │order   │
                     │  8081  │ │ 8082 │ │ 8083 │ │  8084  │
                     └───┬────┘ └──┬───┘ └─┬──┬─┘ └─┬────┬─┘
                         │         │       │  │     │    │
                    ┌────▼───┐ ┌───▼──┐ ┌──▼──▼─┐ ┌─▼────▼┐
                    │product │ │user  │ │cart   │ │order  │   Postgres,
                    │  -db   │ │ -db  │ │ -db   │ │ -db   │   one per service
                    └────────┘ └──────┘ └───────┘ └───────┘
```

**Inter-service calls** (synchronous REST via Spring `RestClient`):
- `cart-service` → `product-service` (price + stock), `user-service` (user exists)
- `order-service` → `cart-service` (read cart, then clear it), `user-service` (user exists)

## Services

| Service          | Port | Owns                     | Calls                         |
|------------------|------|--------------------------|-------------------------------|
| `api-gateway`    | 8080 | routing only             | all four services             |
| `product-service`| 8081 | products                 | —                             |
| `user-service`   | 8082 | users + addresses        | —                             |
| `cart-service`   | 8083 | cart items               | product-service, user-service |
| `order-service`  | 8084 | orders + order items     | cart-service, user-service    |

Each service is a **standalone Maven project** with its own `pom.xml` and
`Dockerfile` — no parent aggregator — so they build and deploy independently.

## Authentication

`user-service` also owns auth (`POST /api/auth/register`, `POST /api/auth/login`),
routed through the gateway. Passwords are **BCrypt**-hashed (`spring-security-crypto`,
not the full security starter) and login/register issue a **JWT** (`jjwt`). The
`User` entity gained a `password` column (`@JsonIgnore`, never serialized out). The
SPA stores the token + user in `localStorage`, sends it as `Authorization: Bearer`
(the gateway forwards it), and gates cart/checkout on being signed in.

**Enforcement.** cart-service and order-service each run a `JwtAuthFilter` over
`/api/**` that requires a valid, unexpired Bearer JWT whose **subject matches the
`X-User-ID` header** — otherwise 401 (missing/invalid token) or 403 (subject ≠
`X-User-ID`). This closes the spoofing hole where any client could set `X-User-ID`
to act as another user. product-service and user-service stay open (browsing,
login, register need no token). The three services share the HMAC secret via
`SECURITY_JWT_SECRET` (user-service signs; cart/order verify) — it **must be
identical** across them. The real value lives in an **untracked `.env`**
(gitignored; copy `.env.example` and set your own); docker-compose loads it and
requires it, failing fast if unset. Runs outside Docker fall back to an insecure
dev default. Because order-service calls cart-service on the user's
behalf, it **forwards the caller's Bearer token** on those internal calls, which
cart-service verifies the same way.

> Seeded users (from `npm run seed`) have no password, so they can't log in —
> create an account via the storefront's **Sign in → Create an account** flow.

## What changed from the monolith

- **JPA relationships became foreign-key ids.** `CartItem`/`Order`/`OrderItem` no
  longer hold `@ManyToOne` references to `User`/`Product`; they store `userId` /
  `productId` (plain `Long`) and resolve the rest over HTTP. No table spans two
  services.
- **The `OrderService → CartService` in-process call became a REST call.**
  order-service reads `GET /api/cart` and then `DELETE /api/cart` (a new
  clear-cart endpoint, unused by the frontend) after placing the order.
- **`GET /api/cart` is enriched in cart-service** so the wire shape the frontend
  expects — a `CartItem` with the full `product` nested and `price` as the line
  total — is preserved exactly.
- **One monolith bug was fixed as a side effect:** the order endpoint was
  `@RestController("/api/order")` (a bean name, not a path). It is now a proper
  `@RequestMapping("/api/order")`, so checkout resolves.
- Business logic (pricing, stock checks, order totals) is otherwise **unchanged**,
  including the monolith's existing `subtotal = lineTotal × quantity` computation,
  preserved for behavioural parity.

The public API contract (paths, request/response JSON, the `X-User-ID` header) is
identical to the monolith, so **the frontend needs no changes**.

## Running the whole stack (Docker)

```bash
cp .env.example .env      # then set a strong SECURITY_JWT_SECRET (required)
docker compose up --build
```

This starts four Postgres instances and all five apps. The gateway is published on
`localhost:8080`. Then, in another terminal:

```bash
cd frontend
npm install
npm run dev          # SPA on :5173, proxies /api → :8080
npm run seed         # populate sample products + a demo customer
```

> Base images are pulled via `mirror.gcr.io/library/...` because this host cannot
> reach the default Docker Hub blob CDN. Change the prefix in the Dockerfiles /
> `docker-compose.yml` if you are on a network with normal Docker Hub access.

Unlike the monolith's in-memory H2 (`ddl-auto=create`, wiped on restart), the
Postgres volumes persist, so seed data survives restarts (`ddl-auto=update`).

## Running a single service locally (without Docker)

Each service defaults its datasource to `localhost` on a distinct port
(`5432`/`5433`/`5434`/`5435`) and its downstream service URLs to `localhost:808x`.
Start the Postgres instances (e.g. `docker compose up product-db user-db cart-db
order-db`), then run a service with the monolith's Maven wrapper:

```bash
./mvnw -f product-service/pom.xml spring-boot:run
```

## Notes / possible next steps

- The gateway is a minimal `RestClient` reverse proxy on the same Spring Boot
  stack (chosen to avoid Spring Cloud version churn on Boot 4.1). Swapping in
  **Spring Cloud Gateway** + a service registry (Eureka) is a clean upgrade — the
  static route table in `ServiceRoutes` maps directly to gateway route configs.
- Inter-service calls are synchronous. Checkout (`order → cart → user`) is a
  natural candidate for **event-driven choreography** (e.g. an `OrderPlaced` event
  over Kafka) if you want to decouple further.
- The monolith (`src/`, root `pom.xml`, `HELP.md`) is left in place for reference.
  Once you've validated the services it can be removed.
```
