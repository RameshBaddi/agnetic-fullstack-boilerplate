---
name: web-ui-feature
description: Workflow for building Next.js App Router web pages and interactive UI components using PPR/SSR/CSR boundaries, shadcn/ui, Tailwind v4 light/dark mode, motion/react animations, and shared TanStack Query hooks.
---

# Web UI Feature Workflow

When asked to build a web page, dashboard view, or interactive component, follow these steps while respecting all rules in `AGENTS.md`.

## Step 1: Install Required shadcn/ui Primitives
- Check `apps/web/src/web-ui/components/ui/` first. If new primitives are needed, instruct the user to run `npx shadcn@latest add <component>` inside `apps/web` (installing into `src/web-ui/components/ui/`).

## Step 2: Build Feature UI Components (`apps/web/src/web-ui/components/<feature>/`)
- Keep all web-specific React components inside `apps/web/src/web-ui/components/<feature>/`.
- **CSR Leaf Isolation:** Keep `"use client"` strictly on interactive leaf components (forms, modals, search bars, action buttons).
- **Light & Dark Mode Parity:** Build every component with semantic theme tokens (`bg-background`, `text-foreground`, `bg-card`, `border-border`) or explicitly paired Tailwind v4 `dark:` classes on all surfaces, text, borders, and states.
- **Smooth Animations (`motion/react`):** Use `motion/react` inside `"use client"` leaf components for subtle enter/exit (`AnimatePresence`), layout (`layoutId`), and micro-interaction transitions using GPU-composited properties (`transform`, `opacity`).
- **Validation & Data:** Import Zod schemas from `@my-app/shared/schemas`, permission helpers from `@my-app/shared/permissions`, and TanStack Query hooks from `@my-app/shared/hooks`.

## Step 3: Wire Up App Router Pages (`apps/web/src/app/(pages)/<route>/page.tsx`)
- **Never put `"use client"` on `page.tsx` or `layout.tsx`.**
- **Apply PPR Architecture (`cacheComponents: true`):**
  - Render static shells and `'use cache'` service data immediately at the page level.
  - Isolate dynamic session checks (`headers()`) and user-specific server components inside `<Suspense fallback={<Skeleton />}>`.
- For auth-gated pages, validate session via `auth.api.getSession({ headers: await headers() })` and `redirect()` unauthorized users cleanly.

## Verification Checklist
- [ ] `page.tsx` and `layout.tsx` remain Server Components with dynamic sections wrapped in `<Suspense>`.
- [ ] Every Tailwind color, border, and surface class supports both light and dark modes (semantic tokens or explicit `dark:` pairs).
- [ ] All `motion/react` animations live strictly inside `"use client"` leaf components in `apps/web/src/web-ui/` (never in `packages/shared/` or Server Components).
- [ ] Zero `src/server/` imports leak into `"use client"` components.
