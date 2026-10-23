# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev          # Start development server (http://localhost:3000, Turbopack)
npm run build        # Production build
npm start            # Start production server
npm run lint         # Run ESLint

npm run test         # Run the vitest suite once
npm run db:generate  # Generate a new Drizzle migration from schema changes
npm run db:migrate   # Apply pending Drizzle migrations
npm run db:view      # Open Drizzle Studio
npm run db:test      # generate -> migrate -> test, in sequence

npm run db:up  # Start the local Postgres instance defined in compose.yaml
npm run db:new # Create a new Postgres container and update it with the latest db changes. Does not overwrite existing container
```

A single test file can be run directly with vitest, e.g. `npx vitest run tests/db/users.test.ts`. `tests/proxy/proxy.test.ts` mocks better-auth and runs without a DB; `tests/proxy/proxy.integration.test.ts` signs up a real user and needs Postgres.

The DB-backed scripts (`db:*`, and any test that touches `src/lib/db`) require `DATABASE_URL`/`DATABASE_PASSWORD` in `.env.local` and a running Postgres (`docker compose up -d` brings one up matching `compose.yaml`).

## Architecture

**Waitlisters** is a virtual queue management system for office hours. Students join digital queues, view their position and estimated wait times, and get notified when it's their turn. Instructors manage queues through a dashboard.

### Stack

- **Next.js 16** (App Router), **React 19**, **TypeScript** strict mode
- **Tailwind CSS 4** via PostCSS, with Prettier + `prettier-plugin-tailwindcss` for class sorting
- **Headless UI** (`@headlessui/react`) for unstyled, accessible form primitives (`Field`, `Label`, `Input`, `Button`, `Tab*`)
- **better-auth** for authentication (email/password + GitHub OAuth), backed by its own Drizzle adapter
- **Drizzle ORM** over `postgres-js`, with **drizzle-kit** for migrations/studio
- **Zod** for form/input validation in server actions
- **Vitest** for tests (not yet wired into CI)

### Path aliases

`tsconfig.json` and `vite.config.ts` define two different alias sets — be aware which file resolution a given import is using:

- `@/*` → `./src/*` (used everywhere, in both app code and vitest)
- `@*` → `./*` (tsconfig only, resolves from the repo root) — this is how `src/lib/db/index.ts` and `drizzle.config.ts` import `@env` → `./env.ts`, and how a few files reach directly into `@node_modules/...` for types/helpers that aren't otherwise exported from a package's public entrypoint

### Config and environment

`env.ts` at the repo root (not under `src/`) is the single source of env config. It calls `process.loadEnvFile("./.env.local")` itself and exports `dbConfig`/`authConfig`, throwing at import time if a required variable is missing. Import it as `@env` rather than reading `process.env` directly elsewhere.

### Database layer (`src/lib/db`)

- `src/lib/db/schema/index.ts` aggregates every schema module into one `schema` object; new tables are added by exporting them from a module under `schema/` and spreading that module in here. This aggregate `schema` is what both `drizzle(...)` (`src/lib/db/index.ts`) and `drizzle.config.ts` consume.
- `schema/auth/auth-schema.ts` holds better-auth's own tables (`user`, `session`, `account`, `verification`) — generated/owned by better-auth, not app domain logic.
- `schema/users.ts` holds the app's domain tables (`instructors`, `students`, `classes`, and the `instructors_classes`/`students_classes` join tables) and references `user` from the auth schema for foreign keys.
- The Drizzle client is created with `casing: "snake_case"`, so camelCase TS column names map automatically to snake_case DB columns — don't hand-roll the snake_case names yourself in schema or migrations.
- `src/lib/db/query/users.ts` is a deprecated pre-better-auth user CRUD module, commented out in place (see its header comment) pending a rewrite against the new schema.

### Auth (`src/lib/auth`, `src/actions`)

- `src/lib/auth/auth.ts` configures the server-side `better-auth` instance (Drizzle adapter, email/password, GitHub social provider, `nextCookies()` plugin for automatic cookie forwarding). `src/app/api/auth/[...all]/route.ts` exposes it to Next's router via `toNextJsHandler`.
- `src/lib/auth/better-auth-client.ts` exposes the client-side `createAuthClient()` (`signIn`/`signOut`/`useSession`) for use in client components.
- Server actions live under `src/actions/`, one `"use server"` file per use case: `auth.ts` (`emailLogin`, `emailSignUp`, `OAuthLogin`, `logOutUser`) and `instructor.ts` (`registerInstructor`). They validate `FormData` with Zod before calling into better-auth or the db query layer, and return a form-state object consumed by `useActionState` in the corresponding form component. `"use server"` files may only export async functions, so shared non-function values (e.g. `genericErrorMessage`) live in plain modules like `src/actions/constants.ts`.
- `src/proxy.ts` (Next 16's replacement for `middleware.ts`, always on the Node runtime) is the route guard: it validates the full session via `auth.api.getSession`, sends signed-out users from `/dashboard/*` to `/login`, sends signed-in users from `/login`/`/register` to their dashboard, and redirects `/dashboard/{otherId}` to the user's own dashboard. Pages and server actions still check the session themselves; class-level (instructor/student) access is not handled there.
- Password complexity is centralized as a single regex string in `src/lib/auth/constants.ts` (`passwordRegexStrict`), reused both server-side (Zod `.regex()`) and client-side (the `pattern` attribute on the password `Input`) so the two stay in sync.
- `.agents/skills/` (tracked via `skills-lock.json`) contains better-auth's own imported skills (best practices, email/password, organization, two-factor) — consult these for better-auth-specific questions rather than general knowledge, since the library's APIs shift between versions.

### Current state

Auth (email/password login + registration, GitHub OAuth) is mid-implementation on the `credentials` branch: the login/register UI and server actions exist but aren't fully wired end-to-end (see TODOs and commented-out code in `src/app/login/page.tsx`, `src/app/register/page.tsx`, and `src/actions/auth.ts`). The dashboard routes under `src/app/dashboard/` are placeholder stubs. `tests/db/users.test.ts` predates the better-auth migration and imports from a schema shape (`@/db/schema/users`, `@/db/query/users`) that no longer matches the current `src/lib/db` layout.
