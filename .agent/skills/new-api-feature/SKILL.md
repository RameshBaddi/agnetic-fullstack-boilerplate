---
name: new-api-feature
description: End-to-end workflow for scaffolding a new full-stack feature across Prisma 7 multi-file schemas, shared Zod schemas, authorization guards, cached backend services, versioned REST API routes, and shared TanStack Query hooks. Use whenever adding a new data model or API resource.
---

# New Full-Stack Feature Workflow

When asked to create a new feature or data resource, execute these 5 steps in strict order while respecting all rules in `AGENTS.md`.

## Step 1: Multi-File Database Schema (`apps/web/prisma/schema/<feature>.prisma`)
- Create a new schema file `apps/web/prisma/schema/<feature>.prisma` (or update the existing feature `.prisma` file).
- Do NOT put `datasource` or `generator` blocks in feature files (those live in `base.prisma`).
- Add proper relations to `User` (defined in `auth.prisma`) with `onDelete: Cascade` where appropriate, and add `@@index` on foreign keys and sorting columns.
- **Strict Guardrail:** Do NOT run any Prisma CLI commands (`prisma migrate`, `prisma generate`, etc.) and do NOT create or edit `.sql` files in `prisma/migrations/`. Instead, explicitly instruct the user to run `pnpm exec prisma migrate dev --name add_<feature>` inside `hublend/apps/web/`.

## Step 2: Shared Validation & Permissions (`packages/shared/`)
- Create `packages/shared/schemas/<feature>.schema.ts` with Zod schemas for create, update, and list query inputs, plus exported `z.infer` types.
- If the feature requires role/plan restrictions, add permission keys to `apps/web/src/server/auth/permissions.ts` and `packages/shared/permissions/`.
- **Constraint:** Zero Prisma, Next.js, or DOM imports in `packages/shared/`.

## Step 3: Backend Service Layer (`apps/web/src/server/services/<feature>.service.ts`)
- Import `prisma` from `@/server/db/prisma` and encapsulate all database queries inside exported service functions.
- **Data-Level Authorization:** Require `actor: { userId: string; role: string }` on all user/tenant-scoped functions and enforce ownership inside Prisma `where` clauses (`where: { id, userId: actor.userId }`).
- **Server Caching:** Add `'use cache'`, `cacheLife()`, and `cacheTag('<feature>')` to read functions. Pass `actor.userId` and filters as explicit arguments (never read `headers()`/`cookies()` inside `'use cache'`).

## Step 4: Versioned REST API Routes (`apps/web/src/app/api/v1/<feature>/route.ts`)
- Create REST Route Handlers (`GET`, `POST`, and `[id]/route.ts` for `GET`, `PATCH`, `DELETE` as needed):
  1. Call `requireAuth(request)` or `requirePermission(request, '<feature>:<action>')` from `src/server/auth/guards.ts` (`401` / `403`).
  2. Validate inputs with Zod schemas from `@my-app/shared/schemas/<feature>.schema` (`400`).
  3. Call `src/server/services/<feature>.service.ts` passing `actor`.
  4. On mutations, call `revalidateTag('<feature>', 'max')`.
  5. Return clean JSON with standard HTTP status codes.

## Step 5: Shared API Client & TanStack Query Hooks (`packages/shared/`)
- Create `packages/shared/api-client/<feature>.api.ts` with typed fetch functions accepting `{ baseUrl, headers }`.
- Create `packages/shared/hooks/use-<feature>.ts` with query key factories, `useQuery` hooks, and `useMutation` hooks that invalidate query keys on success.

## Verification Checklist
- [ ] Zero Prisma CLI commands executed and zero `.sql` migration files manually modified.
- [ ] Zero imports from `apps/web/src/server` inside `packages/shared` or client components.
- [ ] Feature permissions (`guards.ts`) and row-level ownership (`actor.userId` in Prisma `where`) are both enforced on the server.
- [ ] Mutations invalidate both `revalidateTag('<feature>', 'max')` and TanStack Query keys.