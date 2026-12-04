# Hublend

A full-stack monorepo running a **Next.js web application and versioned REST API** today, architected to scale seamlessly to a **React Native / Expo mobile app** and **Redis/BullMQ** background workers without refactoring.

---

## Tech Stack

- **Monorepo & Package Manager:** `pnpm` Workspaces (`apps/*`, `packages/*`)
- **Web & REST API:** Next.js (App Router, TypeScript, Partial Prerendering via `cacheComponents: true`)
- **Database & ORM:** PostgreSQL + Prisma
- **Authentication & OTP:** Better Auth (`@better-auth/expo`, `phoneNumber` SMS OTP, `emailOTP`, RBAC/Access Control)
- **Notifications:** Provider-agnostic Email & SMS services (`apps/web/src/server/notifications/`)
- **Validation & Contracts:** Zod (`packages/shared/schemas/`)
- **Client Data & Cache:** TanStack Query (`packages/shared/hooks/`)
- **Server Caching:** Next.js `'use cache'` + `cacheTag` + `revalidateTag`
- **Web UI, Styling & Animations:** Tailwind CSS v4 + `next-themes` (Light/Dark mode) + `shadcn/ui` + `motion` (`motion/react`)
- **Infrastructure:** Docker + Docker Compose
- **Future Mobile App:** React Native + Expo (`apps/mobile/`)
- **Future Scaling (Ready to Plug In):** Redis + BullMQ

---

## Project Structure

```text
my-app/
├── apps/
│   ├── web/                            # Next.js Web App & Versioned REST API
│   │   ├── Dockerfile                  # Multi-stage production build
│   │   ├── next.config.ts              # Standalone output + PPR enabled
│   │   ├── prisma/
│   │   │   ├── schema.prisma           # PostgreSQL models & Better Auth tables
│   │   │   └── migrations/             # Prisma-generated SQL migrations
│   │   └── src/
│   │       ├── app/
│   │       │   ├── (pages)/            # Web UI pages & layouts (Server Components / PPR)
│   │       │   ├── globals.css         # Tailwind v4 + class-based dark variant
│   │       │   ├── layout.tsx          # Root providers (Theme, Query, MotionConfig)
│   │       │   └── api/
│   │       │       ├── auth/[...all]/route.ts  # Unified Better Auth handler (Web + Expo)
│   │       │       └── v1/             # Versioned REST API endpoints
│   │       ├── server/                 # Backend-only (Prisma, Auth, Guards, Services)
│   │       │   ├── db/prisma.ts
│   │       │   ├── auth/
│   │       │   ├── notifications/
│   │       │   └── services/
│   │       └── web-ui/                 # Browser-only UI (shadcn/ui, providers, motion widgets)
│   │           ├── components/
│   │           └── lib/
│   └── mobile/                         # Placeholder for future React Native / Expo app
├── packages/
│   └── shared/                         # 100% platform-agnostic code (Web + Mobile)
│       ├── schemas/                    # Zod validation schemas & inferred TS types
│       ├── permissions/                # Shared RBAC permission helpers
│       ├── api-client/                 # Typed HTTP fetchers
│       ├── hooks/                      # Shared TanStack Query hooks
│       └── types/                      # Shared API response & error types
├── .agent/
│   └── skills/                         # AI assistant workflow playbooks
├── docker-compose.yml                  # Local PostgreSQL (and profiled Redis)
├── .env.example                        # Environment variable template
├── AGENTS.md                           # Architecture & engineering guardrails
├── pnpm-workspace.yaml
└── package.json
```

---

## Prerequisites

- **Node.js:** v20+
- **pnpm:** v9+ (`corepack enable`)
- **Docker & Docker Compose:** For running local PostgreSQL (and future Redis)

---

## Getting Started

### 1. Install Dependencies
```bash
pnpm install
```

### 2. Configure Environment Variables
```bash
cp .env.example .env
```
Update `.env` with your PostgreSQL connection string (`DATABASE_URL`), `BETTER_AUTH_SECRET`, and your Email/SMS provider credentials.

### 3. Start Local Database
```bash
docker compose up -d
```

### 4. Generate Auth Schema & Run Database Migrations
```bash
pnpm --filter web dlx @better-auth/cli generate
pnpm --filter web exec prisma migrate dev --name init
```

### 5. Start the Development Server
```bash
pnpm --filter web dev
```
The web app will be available at `http://localhost:3000` and the REST API at `http://localhost:3000/api/v1`.

---

## Common Commands

| Task | Command |
| :--- | :--- |
| **Start Web & API Dev Server** | `pnpm --filter web dev` |
| **Install Package in Web App** | `pnpm add <pkg> --filter web` |
| **Install Package in Shared** | `pnpm add <pkg> --filter @my-app/shared` |
| **Add shadcn/ui Component** | `pnpm --filter web dlx shadcn@latest add <component>` |
| **Create Prisma Migration** | `pnpm --filter web exec prisma migrate dev --name <name>` |
| **Generate Prisma Client** | `pnpm --filter web exec prisma generate` |
| **Seed App Users** | `pnpm --filter web db:seed` |
| **Start Local PostgreSQL** | `docker compose up -d` |
| **Start Local PostgreSQL + Redis** | `docker compose --profile scale up -d` |
| **Build Production Docker Image** | `docker build -f apps/web/Dockerfile -t my-app-web .` |

---

## Architecture Principles

- **Mobile-Ready API:** All client mutations and data reads are exposed via versioned REST endpoints (`/api/v1/*`) validated with `request.headers` so Web cookies and `@better-auth/expo` tokens work identically.
- **Strict Layer Isolation:**
  - `packages/shared/` contains zero DOM, Next.js, or Prisma imports so it can be imported directly by `apps/mobile/` later.
  - `apps/web/src/server/` is strictly server-only.
  - `apps/web/src/web-ui/` isolates all browser-only UI (`shadcn/ui`, `next-themes`, `motion/react`).
- **Defense-in-Depth Security:** Every protected route validates permissions via server guards (`src/server/auth/guards.ts`) and enforces row-level ownership inside Prisma queries (`src/server/services/`).
- **Light & Dark Mode Parity:** All UI components use semantic theme tokens or explicitly paired Tailwind v4 `dark:` classes.

---

## Human Developer Reference Commands (With Working Directory)

- Install Workspace Dependencies (hublend/): pnpm install -r
- Add Package to Web App (hublend/): pnpm add <pkg> --filter web
- Add Package to Shared (hublend/): pnpm add <pkg> --filter @my-app/shared
- Start Local Dev DB (hublend/): pnpm db:up (or docker compose up -d)
- Start Local Dev DB + Redis (hublend/): pnpm db:scale:up (or docker compose --profile scale up -d)
- Run Web Dev Server (hublend/): pnpm --filter web dev
- Run Production Stack via Docker (hublend/): docker compose -f docker-compose.prod.yml --env-file .env up -d --build
- Generate Prisma Client (hublend/ — Human Only): pnpm --filter web exec prisma generate
- Run Prisma Migration (hublend/ — Human Only): pnpm --filter web exec prisma migrate dev --name <migration_name>
- Seed App Users (hublend/): pnpm --filter web db:seed
- Add shadcn/ui Component (hublend/apps/web/): pnpm dlx shadcn@latest add <component>
