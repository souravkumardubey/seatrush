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

## Planned repository layout

```
seatrush/
├── frontend/               # Next.js customer + organizer UI
├── backend/                # NestJS modular monolith (one codebase, three processes)
│   ├── src/
│   │   ├── modules/        # catalog, inventory, waiting-room, orders, payments, tickets, ...
│   │   ├── common/         # auth, idempotency, rate limit, errors, telemetry
│   │   ├── main.api.ts     # HTTP API entrypoint
│   │   ├── main.realtime.ts # Socket.IO entrypoint (seat map + queue position)
│   │   └── main.worker.ts  # hold expiry, outbox relay, notifications, reconciliation
│   ├── prisma/             # schema + migrations
│   └── redis-scripts/      # Lua scripts for holds and the waiting room
├── contracts/              # OpenAPI spec + generated TS SDK (used by frontend)
├── load-tests/             # k6 scenarios
├── infra/
│   ├── docker/             # docker-compose for local dev
│   ├── k8s/                # Helm charts
│   └── grafana/            # dashboards
└── docs/
```

## Documentation

- [Architecture](docs/ARCHITECTURE.md): services, request flows, design decisions
- [API design](docs/API.md): endpoints, conventions, idempotency, errors
- [Data model](docs/DATA_MODEL.md): Postgres schema and Redis key design
- [Scalability and correctness](docs/SCALABILITY.md): concurrency, waiting room, failure handling
- [Roadmap](docs/ROADMAP.md): build phases and milestones

## Target numbers (to be confirmed with k6)

| Metric | Target |
|---|---|
| Hold seat API p99 | < 50 ms at 5k RPS |
| Seat map read p99 | < 30 ms (cached) |
| Double bookings | **0** under a 50k-virtual-user flash sale |
| Double charges | **0** with retried and replayed webhooks |
| Waiting room admit rate | Configurable, e.g. 500 users/s |

## Status

Planning stage. See the [roadmap](docs/ROADMAP.md).
