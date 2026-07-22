# Storefront (React + Vite + TypeScript)

An Apple.com-inspired storefront for the `ecom-application` Spring Boot API.
Hand-written custom CSS (no UI framework), typed API client, cart & checkout.

## Prerequisites

- Node 18+ (built on Node 24)
- The Spring Boot backend running on `http://localhost:8080`
  (from the repo root: `./mvnw spring-boot:run`)

## Getting started

```bash
cd frontend
npm install

# 1. Start the backend first (separate terminal, from repo root):
#    ./mvnw spring-boot:run

# 2. Seed sample products + a demo customer (the H2 DB is in-memory and
#    reset on every backend restart, so re-run this after each boot):
npm run seed

# 3. Start the dev server:
npm run dev        # http://localhost:5173
```

## How it talks to the API

- Vite's dev server **proxies `/api/*` to `http://localhost:8080`**
  (see `vite.config.ts`), so the browser only hits `:5173` and there's **no
  CORS setup needed** on the backend for development.
- Cart and order requests send an **`X-User-ID`** header. The current user id
  is stored in `localStorage` under `ecom.userId` (defaults to `1`, which the
  seed script's demo customer normally gets on a fresh DB).
- For a deployed backend, set `VITE_API_BASE` instead of relying on the proxy.

## Pages

| Route            | What it does                                             |
| ---------------- | -------------------------------------------------------- |
| `/`              | Apple-style hero, featured promo tiles, product lineup   |
| `/product/:id`   | Product detail, quantity picker, Add to Bag / Buy        |
| `/cart`          | Review bag, remove items, subtotal                       |
| `/checkout`      | Place order via `POST /api/order`, order confirmation    |

## Known backend caveats (surfaced in the UI)

These are pre-existing bugs in the API, not the frontend:

1. **Checkout route** — `OrderController` is annotated
   `@RestController("/api/order")`, which sets a Spring **bean name**, not a
   path. `POST /api/order` won't resolve until it's changed to
   `@RestController` + `@RequestMapping("/api/order")`. The checkout page shows
   a hint if this happens.
2. **Double order creation** — `OrderController.createOrder` calls the service
   twice; orders may be created twice per checkout.
3. **Subtotal double-count** — `OrderService` multiplies the already-computed
   line total by quantity again when building `OrderItemDTO.subtotal`.

The storefront targets the *intended* endpoints, so fixing these on the
backend makes everything work end-to-end with no frontend change.
```
