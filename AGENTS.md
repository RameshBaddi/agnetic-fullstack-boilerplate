# AGENTS.md — Project Architecture & Engineering Rules

## UI/UX Architecture
- **Component Isolation:** Always define or modify UI components (Types or Instances) within their own dedicated feature file. Do not inline or scatter component definitions across unrelated files.
- **Mobile-First Design:** When building any new UI/UX, start with the mobile layout first, then progressively scale up to web/desktop breakpoints.

## State Management
- **Zustand for Local State:** Whenever local state is required, use a Zustand store. Always enable persistence (`persist` middleware) for that store so the state survives reloads.

## Design References
- **Check Attachments:** When the user asks for a UI design reference, always inspect the attachment provided in the same chat session before implementing.

## Styling Rules
- **No Hardcoded Colors:** Never hardcode color values (hex, rgb, hsl, etc.). Always reference colors defined in the Tailwind config (e.g., `bg-primary`, `text-secondary`).
- **No `!important`:** Never use `!important` in any CSS or Tailwind class, under any circumstance. Resolve specificity issues through proper structure instead.

## 0. Session Initialization & CodeGraph Sync (Mandatory)
- **Initialize or sync CodeGraph at the start of every new session.** Check if CodeGraph is already initialized in the repository (e.g., `.codegraph/` directory exists); if not found, run `codegraph init` first, then run `codegraph sync` before inspecting files, planning architecture, or making edits so your codebase index and dependency graph reflect the latest repository state.
- **Re-sync after major structural changes:** Run `codegraph sync` again after creating new modules, moving files across workspaces (`apps/web`, `packages/shared`), or updating dependencies.


## 1. Project Overview & Finalized Stack
This repository (`hublend`) is a monorepo designed to run a **Next.js web application + REST API backend** today while staying 100% ready for a **React Native / Expo mobile app** and **Redis/BullMQ scaling** later.

- **Package Manager & Monorepo Layout:** **pnpm** Workspaces (`pnpm-workspace.yaml` covering `apps/*` and `packages/*`) — never use `npm` or `yarn` lockfiles.
- **Web & API Framework:** Next.js (App Router, TypeScript, `src/` directory, `output: "standalone"`, `cacheComponents: true`)
- **Database & ORM:** PostgreSQL + **Prisma 7** (`apps/web/prisma.config.ts` + multi-file schemas in `apps/web/prisma/schema/*.prisma` + `@prisma/adapter-pg`)
- **Authentication & OTP:** Better Auth (`better-auth` + `@better-auth/expo`, `phoneNumber` SMS OTP, `emailOTP`, and RBAC/access control plugins)
- **Notifications & Templates:** Provider-agnostic Email & SMS services (`apps/web/src/server/notifications/`) with dedicated templates (`notifications/templates/`)
- **Validation & Contracts:** Zod (`packages/shared/schemas/`)
- **Client Data Fetching & Cache:** TanStack Query (`packages/shared/hooks/`)
- **Server-Side Caching:** Next.js `'use cache'` + `cacheLife` + `cacheTag` + `revalidateTag`
- **Web UI, Styling & Motion:** Tailwind CSS v4 + `next-themes` (light/dark mode) + `shadcn/ui` + `motion` (`motion/react`) inside `apps/web/src/web-ui/`
- **Containerization:** Docker + Docker Compose (`docker-compose.yml` for dev, `docker-compose.prod.yml` + `apps/web/Dockerfile` for prod)
- **Future Mobile App:** React Native + Expo (`apps/mobile/` — currently empty placeholder)
- **Future Scaling Infrastructure (Not Installed Yet):** Redis + BullMQ (`apps/web/src/server/db/redis.ts` & `src/server/queue/`)

---

## 2. Monorepo Directory Structure & Strict Boundaries

```text
hublend/
├── apps/
│   ├── web/                            # Next.js Web App & Versioned REST API
│   │   ├── Dockerfile                  # Multi-stage production container (pnpm + standalone + Prisma)
│   │   ├── next.config.ts              # output: "standalone", cacheComponents: true
│   │   ├── prisma.config.ts            # Prisma 7 config (points to prisma/schema/ & root .env)
│   │   ├── prisma/
│   │   │   ├── migrations/             # Prisma-generated SQL migrations (never edit manually)
│   │   │   └── schema/                 # Multi-file Prisma 7 schemas
│   │   │       ├── base.prisma         # generator (prisma-client) + datasource
│   │   │       ├── auth.prisma         # Better Auth models & enums
│   │   │       └── <feature>.prisma    # Each domain model in its own .prisma file
│   │   └── src/
│   │       ├── generated/
│   │       │   └── prisma/             # Prisma 7 generated client output (gitignored)
│   │       ├── app/
│   │       │   ├── (pages)/            # Web-only pages & layouts (Server Components / PPR)
│   │       │   ├── globals.css         # Tailwind v4 (@import "tailwindcss" + @custom-variant dark)
│   │       │   ├── layout.tsx          # Root layout (AppProviders: Theme, Query, MotionConfig)
│   │       │   └── api/
│   │       │       ├── auth/[...all]/route.ts  # Unified Better Auth endpoint (Web + Expo)
│   │       │       └── v1/             # Versioned REST endpoints for Web & Mobile
│   │       │
│   │       ├── server/                 # STRICT BACKEND ONLY (Never import in client/shared)
│   │       │   ├── db/
│   │       │   │   └── prisma.ts       # Singleton PrismaClient + @prisma/adapter-pg
│   │       │   ├── auth/
│   │       │   │   ├── auth.ts         # Better Auth config (Prisma, Expo, OTP, RBAC plugins)
│   │       │   │   ├── permissions.ts  # Role & feature permission matrix
│   │       │   │   └── guards.ts       # Server guards: requireAuth(), requirePermission()
│   │       │   ├── notifications/
│   │       │   │   ├── email.service.ts # Provider-agnostic Email delivery (Resend/SES/SMTP)
│   │       │   │   ├── sms.service.ts   # Provider-agnostic SMS OTP delivery (Twilio/MSG91/SNS)
│   │       │   │   └── templates/
│   │       │   │       ├── email/
│   │       │   │       │   ├── base.layout.tsx   # Shared HTML email wrapper
│   │       │   │       │   ├── otp.email.tsx     # 6-digit email OTP verification template
│   │       │   │       │   ├── welcome.email.tsx # Onboarding / welcome email template
│   │       │   │       │   └── index.ts          # Typed email template registry & renderer
│   │       │   │       └── sms/
│   │       │   │           ├── otp.sms.ts        # 6-digit SMS OTP message + DLT template ID
│   │       │   │           ├── alert.sms.ts      # Transactional SMS alert templates
│   │       │   │           └── index.ts          # Typed SMS template registry & formatter
│   │       │   └── services/           # Core business logic, ownership filters & 'use cache'
│   │       │
│   │       └── web-ui/                 # STRICT WEB BROWSER ONLY (Never import in shared/mobile)
│   │           ├── components/
│   │           │   ├── ui/             # shadcn/ui primitives
│   │           │   ├── providers/      # app-providers.tsx (Theme, Query, MotionConfig)
│   │           │   └── <feature>/      # Feature-specific web components & motion leaf widgets
│   │           └── lib/
│   │               ├── utils.ts        # shadcn cn() helper
│   │               └── auth-client.ts  # Better Auth React web client
│   │
│   └── mobile/                         # Empty placeholder for future Expo app (.gitkeep)
│
├── packages/
│   └── shared/                         # 100% PORTABLE CODE (Shared by Web & Mobile)
│       ├── schemas/                    # Zod validation schemas & inferred TS types
│       ├── permissions/                # Pure UI role/feature permission helpers (can())
│       ├── api-client/                 # Platform-agnostic typed fetch functions
│       ├── hooks/                      # Shared TanStack Query hooks
│       ├── types/                      # Shared API response & error types
│       ├── package.json                # Referenced via "workspace:*" in apps
│       └── tsconfig.json
│
├── .agent/
│   └── skills/                         # On-demand workflow playbooks (SKILL.md)
├── docker-compose.yml                  # Local dev PostgreSQL (and profiled Redis)
├── docker-compose.prod.yml             # Production containerized PostgreSQL + Web stack
├── .dockerignore
├── .env                                # Local secrets (gitignored)
├── .env.example                        # Documented environment variables
├── AGENTS.md                           # Global architecture & engineering rules
├── pnpm-workspace.yaml                 # pnpm workspace package globs
├── pnpm-lock.yaml                      # Single root lockfile
├── tsconfig.base.json                  # Shared root TypeScript compiler options
└── package.json                        # Root workspace scripts
```

### Hard Import & Workspace Rules (Never Violate)
1. **Strict `pnpm` Workspace Hygiene:** Always install dependencies via `pnpm add <pkg> --filter <workspace>` and link internal packages using `"@my-app/shared": "workspace:*"`. Never generate `package-lock.json` or `yarn.lock`.
2. **`packages/shared/` must remain 100% platform-agnostic.** NEVER import `react-dom`, `next/*`, `shadcn/ui`, `motion/react`, `prisma`, or Node.js modules (`fs`, `crypto`) inside `packages/shared/`. Everything here must run identically in Next.js and React Native / Expo.
3. **`apps/web/src/server/` is backend-only.** NEVER import anything from `src/server/` into `"use client"` components, `src/web-ui/`, or `packages/shared/`. Keep all email and SMS templates strictly inside `src/server/notifications/templates/`—never hardcode message copy or HTML templates inside `auth.ts` or `services/`.
4. **`apps/web/src/web-ui/` is web-browser-only.** Keep all `shadcn/ui` components, `next-themes`, `motion/react` animations, and browser Better Auth clients strictly inside `src/web-ui/`.

---

## 3. Coding Conventions & Architectural Patterns

### API Routes (`apps/web/src/app/api/v1/...`)
- **REST-first for mobile compatibility:** Expose all client data and mutation endpoints as versioned REST Route Handlers under `/api/v1/` (do not rely solely on Next.js Server Actions, as Expo cannot call them).
- **Keep Route Handlers thin:** Every handler must follow this exact sequence:
  1. **Authenticate & Authorize:** Call `requireAuth(request)` or `requirePermission(request, '<feature>:<action>')` from `src/server/auth/guards.ts` (return `401` if unauthenticated, `403` if forbidden).
  2. **Validate:** Parse inputs using Zod schemas from `@my-app/shared/schemas` (return `400` on validation errors).
  3. **Execute:** Delegate business logic and database access to `apps/web/src/server/services/`.
  4. **Invalidate Cache:** On writes (`POST`, `PATCH`, `DELETE`), call `revalidateTag('<feature>', 'max')`.
  5. **Respond:** Return standardized JSON responses with proper HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`).

### Authentication, SMS/Email OTP & Authorization Guards (`src/server/auth/` & `src/server/notifications/`)
- **Unified Session Handling:** Always validate sessions using `request.headers` (`auth.api.getSession({ headers: request.headers })`) so web cookies and future `@better-auth/expo` headers work seamlessly. Keep `@better-auth/expo` enabled in `auth.ts` with the mobile scheme in `trustedOrigins`.
- **SMS OTP & Email OTP:**
  - Use Better Auth's `phoneNumber` and `emailOTP` plugins so Web and Expo share identical 6-digit OTP flows (avoid web-only magic links for mobile compatibility).
  - Validate E.164 phone numbers (`+91...`, `+1...`) via Zod in `packages/shared/schemas/`.
  - Never call third-party SDKs (Resend, Twilio, AWS SES/SNS, MSG91) directly in `auth.ts` or `services/`—route all delivery through `src/server/notifications/email.service.ts` and `sms.service.ts` (logging OTPs to console in local development).
  - Keep login/verification OTP delivery synchronous for instant arrival; reserve future BullMQ queues for non-urgent transactional emails.
- **Two-Layer Authorization (Never rely on UI hiding alone):**
  - **Feature / Role Guards (`guards.ts` & `permissions.ts`):** Define granular `resource:action` permissions using Better Auth's access control / role plugins and enforce them via `requirePermission()`. Export pure `can(role, permission)` helpers in `packages/shared/permissions/` for UI conditional rendering.
  - **Data-Level / Row-Level Restrictions (`services/`):** Every service function accessing user- or tenant-owned records MUST require `actor: { userId: string; role: string }` and enforce ownership directly inside Prisma `where` clauses (e.g., `where: { id, userId: actor.userId }`).

### Service Layer & Server Caching (`apps/web/src/server/services/`)
- All Prisma queries live exclusively inside `src/server/services/*.service.ts`.
- Use Next.js `'use cache'`, `cacheLife()`, and `cacheTag()` on read-heavy service functions, and invalidate via `revalidateTag()` on mutations.
- **Never** call `headers()` or `cookies()` inside a `'use cache'` function; pass `actor.userId` or filters explicitly as arguments so Next.js includes them in the cache key.
- Keep services cleanly abstracted so Redis caching (`redis.ts`) and BullMQ producers (`queue/`) can be added later without modifying `route.ts` files.

### Rendering Strategy: SSR, CSR & PPR (`apps/web/src/app/(pages)/` & `src/web-ui/`)
Default to **Server Components** and use **Partial Prerendering (PPR)** (`cacheComponents: true`) to pair instant static shells with dynamic personalized streaming:

### Database & Prisma 7 Rules (Strict Guardrail)
- **NEVER execute any Prisma CLI commands directly.** Do not run `prisma migrate`, `prisma db push`, `prisma db seed`, `prisma studio`, `prisma reset`, `prisma generate`, or `@better-auth/cli generate` via terminal/shell tools.
- **NEVER write or modify SQL migration files manually.** All `.sql` files inside `apps/web/prisma/migrations/` must be generated exclusively by Prisma from `prisma/schema/*.prisma`—never create, edit, or delete migration SQL files by hand.
- **Multi-File Schema Organization (`apps/web/prisma/schema/`):**
  - Keep generator and datasource blocks in `base.prisma` (do NOT put `url = env("DATABASE_URL")` in `.prisma` files; Prisma 7 manages `datasource.url` in `apps/web/prisma.config.ts`).
  - Keep Better Auth models in `auth.prisma`, and create a dedicated `<feature>.prisma` file inside `apps/web/prisma/schema/` for each new domain feature.
  - Import `PrismaClient` from `@/generated/prisma/client` and instantiate it with `@prisma/adapter-pg` inside `apps/web/src/server/db/prisma.ts`.

### Next.js 16 Platform Rules
- **Top-Level `cacheComponents: true`:** Configure `cacheComponents: true` at the top level of `apps/web/next.config.ts` (never under `experimental`).
- **Async Request APIs (Mandatory):** In Next.js 16, `params`, `searchParams`, `cookies()`, `headers()`, and `draftMode()` are strictly asynchronous—always `await` them (`const { id } = await params;`, `await headers()`, `await cookies()`).
- **`proxy.ts` Instead of `middleware.ts`:** Next.js 16 replaces `middleware.ts` with `apps/web/src/proxy.ts` (exporting `export function proxy(request: NextRequest)`). Use `proxy.ts` when adding future Redis API rate limiting or edge routing, while keeping heavy auth/RBAC enforcement inside `src/server/auth/guards.ts`.
- **Two-Argument `revalidateTag()`:** Always pass a `cacheLife` profile as the second argument in Next.js 16 (`revalidateTag("<tag>", "max")`). Use `updateTag("<tag>")` only inside web Server Actions when immediate read-your-writes expiration is needed.




<!-- CODEGRAPH_START -->
## CodeGraph

In repositories indexed by CodeGraph (a `.codegraph/` directory exists at the repo root), reach for it BEFORE grep/find or reading files when you need to understand or locate code:

- **MCP tool** (when available): `codegraph_codegraph_explore` answers most code questions in one call — the relevant symbols' verbatim source plus the call paths between them, including dynamic-dispatch hops grep can't follow. Name a file or symbol in the query to read its current line-numbered source. If it's listed but deferred, load it by name via tool search.
- **Shell** (always works): `codegraph explore "<symbol names or question>"` prints the same output.

If there is no `.codegraph/` directory, skip CodeGraph entirely — indexing is the user's decision.

OpenCode puts the MCP server's key in front of each tool's name, so it lists this tool as `codegraph_codegraph_explore` where other agents list `codegraph_explore`; if the server is registered under another key, that key replaces the first `codegraph_`.
<!-- CODEGRAPH_END -->
