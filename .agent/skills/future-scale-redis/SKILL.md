---
name: future-scale-redis
description: "Step-by-step migration blueprint to upgrade the backend with Redis for Better Auth secondaryStorage, API rate limiting, service-layer caching, and BullMQ background workers without breaking existing REST API routes."
---

# Future Redis & BullMQ Scaling Workflow

When asked to enable Redis caching, API rate limiting, or background job queues, execute these 4 upgrades in order without altering `/api/v1/` public contracts.

## Step 1: Activate Redis in Docker & Create Singleton Client (`apps/web/src/server/db/redis.ts`)
- Start Redis locally via `docker compose --profile scale up -d` and configure `REDIS_URL`.
- Create a singleton `ioredis` client in `apps/web/src/server/db/redis.ts` with `maxRetriesPerRequest: null`.

## Step 2: Better Auth Session & OTP Caching (`apps/web/src/server/auth/auth.ts`)
- Pass the Redis instance into Better Auth's `secondaryStorage` (`get`, `set`, `delete`) and enable secondary storage rate limiting so `/api/auth/*` session checks and OTP rate limits hit Redis instead of PostgreSQL.

## Step 3: API Gateway Rate Limiting & Service Caching
- Add Redis-backed rate limiting on `/api/v1/*` keyed by authenticated `userId` or client IP.
- Wrap high-read Prisma queries inside `apps/web/src/server/services/*.service.ts` with Redis cache-aside (`get` -> fallback to Prisma -> `set` with TTL) and delete keys on mutations.

## Step 4: BullMQ Background Workers (`apps/web/src/server/queue/`)
- Create `src/server/queue/queues.ts` (producers) and `src/server/queue/workers/index.ts` (standalone worker entry point).
- Never initialize BullMQ `Worker` instances inside Next.js `route.ts` files—run workers as an isolated process reusing functions from `src/server/services/` and `src/server/notifications/`.

## Verification Checklist
- [ ] All `/api/v1/*` contracts remain 100% backward-compatible for Web and Expo clients.
- [ ] BullMQ workers run in an isolated process separate from Next.js HTTP routes.
- [ ] Every Redis cache key has an explicit TTL and invalidation path on writes.
