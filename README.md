# SeatRush

A ticketing and flash-sale platform (BookMyShow / Ticketmaster style) that keeps working when 100k users fight over 5k seats.

SeatRush is an API-first, full-stack portfolio project. The goal is correctness under heavy concurrency: no double-booked seats, no double charges, and fair access during traffic spikes.

## Problem

When a popular concert goes on sale, these things happen:

- Traffic jumps 100–1000× within seconds.
- Many users try to grab the same seats at the same moment.
- Payments are slow, can fail, and sometimes arrive twice through webhooks.
- Bots try to buy up all the inventory.

Most CRUD apps fall over in this situation. SeatRush is designed for it.

## Core features

| Area | Features |
|---|---|
| Catalog | Venues, seat maps (sections, rows, seats, price tiers), events, shows, search |
| Inventory | Atomic multi-seat holds with a TTL, automatic release, live seat-map updates |
| Waiting room | Token-based virtual queue that admits users at a controlled rate during flash sales |
| Checkout | Saga: hold → payment → confirm, or compensate by releasing seats and refunding |
| Payments | Stripe/Razorpay test mode, signed webhooks, idempotency, reconciliation |
| Tickets | QR-coded e-tickets (PDF), entry scan and validation API |
| Accounts | OIDC auth, roles (customer / organizer / admin), organizer dashboards |
| Platform | Public REST API (OpenAPI 3.1), API keys, rate limits, webhooks for organizers |

## Tech stack

| Layer | Choice |
|---|---|
| Repo | Single repo, pnpm workspaces (`frontend`, `backend`, `contracts`) |
| API | NestJS (Fastify adapter), TypeScript |
| Contract | OpenAPI 3.1 (contract-first), generated TS SDK |
| Database | PostgreSQL 16 (Prisma + raw SQL on hot paths) |
| Holds / cache / queue | Redis 7 (Lua scripts, TTL keys, sorted sets) |
| Event bus | Redpanda (Kafka API), transactional outbox |
| Workers | BullMQ / NestJS microservices |
| Real-time | Socket.IO with the Redis adapter |
| Payments | Stripe or Razorpay (test mode) |
| Auth | Keycloak (OIDC) or Better Auth |
| Frontend | Next.js (App Router), Tailwind, shadcn/ui, TanStack Query |
| Search | Meilisearch (optional) |
| Observability | OpenTelemetry → Grafana, Prometheus, Tempo, Loki |
| Load testing | k6 |
| Infra | Docker Compose (dev), Kubernetes (k3d/kind) with Helm, HPA, KEDA |
| CI/CD | GitHub Actions with Testcontainers |

Possible extension: rewrite `inventory` in Go and compare the k6 results against the NestJS version.

## Repository layout

```
seatrush/
├── frontend/                # Next.js 16 app (customer + organizer UI), Auth.js + Keycloak
├── backend/                 # NestJS modular monolith: one codebase, three processes
│   ├── src/
│   │   ├── core/            # config, logging, errors, database, redis, health, metrics
│   │   ├── modules/         # (planned) catalog, inventory, waiting-room, orders, payments, ...
│   │   ├── realtime/        # Socket.IO gateway + Redis adapter
│   │   ├── worker/          # background jobs (hold expiry, outbox relay, ...)
│   │   ├── main.api.ts      # HTTP API entrypoint            :4000
│   │   ├── main.realtime.ts # WebSocket entrypoint            :4001
│   │   └── main.worker.ts   # worker entrypoint (probes only)  :4002
│   ├── prisma/              # schema + migrations
│   └── test/                # e2e tests
├── contracts/               # OpenAPI 3.1 spec + generated typed client
├── infra/docker/            # docker compose stack + Keycloak realm
└── .github/workflows/       # CI
```

## Getting started

**Prerequisites:** Node.js 24 (see `.nvmrc`), pnpm 10 (`corepack enable`), Docker.

```bash
cp .env.example .env          # then set AUTH_SECRET: openssl rand -base64 32
pnpm install
pnpm infra:up                 # Postgres, Redis, Redpanda, Keycloak, Mailpit
pnpm dev                      # generates code, then runs the API (:4000) and web app (:3000)
```

Run the other backend processes in separate terminals:

```bash
pnpm --filter @seatrush/backend dev:realtime
pnpm --filter @seatrush/backend dev:worker
```

### Local services

| Service | URL | Credentials |
|---|---|---|
| Web app | http://localhost:3000 | Keycloak users below |
| API probes | http://localhost:4000/healthz, `/readyz`, `/metrics` | none |
| Keycloak admin | http://localhost:58080 | `admin` / `admin` |
| Redpanda console | http://localhost:58081 | none |
| Mailpit | http://localhost:58025 | none |
| Postgres | `localhost:55432` | `seatrush` / `seatrush` |
| Redis | `localhost:56379` | none |

Dev users in the `seatrush` realm (password `password`): `customer`, `organizer`, `admin`.
Host ports are configurable in `.env`.

### Common commands

| Command | What it does |
|---|---|
| `pnpm generate` | Generate the Prisma client and API types from the OpenAPI spec |
| `pnpm lint` / `pnpm typecheck` / `pnpm test` | Checks across all packages |
| `pnpm build` | Production builds |
| `pnpm format` | Format with Prettier |
| `docker build -f backend/Dockerfile -t seatrush-backend .` | Backend image (runs api by default; override `CMD` for realtime/worker) |

## Target numbers (to be confirmed with k6)

| Metric | Target |
|---|---|
| Hold seat API p99 | < 50 ms at 5k RPS |
| Seat map read p99 | < 30 ms (cached) |
| Double bookings | **0** under a 50k-virtual-user flash sale |
| Double charges | **0** with retried and replayed webhooks |
| Waiting room admit rate | Configurable, e.g. 500 users/s |

## Status

**Phase 0 (foundations) complete:** workspace and tooling, local infrastructure, OpenAPI contract with
generated client, backend api/realtime/worker processes with health, readiness, metrics, structured
logging and problem-details errors, Next.js app with Keycloak sign-in, Docker image and CI.

**Next:** Phase 1, the catalog (venues, seat maps, events, shows).
