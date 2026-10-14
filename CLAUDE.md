# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev          # Dev server at http://localhost:3000
npm run build        # Production build
npm run lint         # ESLint (next core-web-vitals + typescript configs)
npm test             # Vitest, single run (vitest --run)
npx vitest --run tests/db/users.test.ts   # Run one test file
npx vitest --run -t "by email"            # Run tests whose name matches

npm run db:generate  # drizzle-kit: generate SQL migration from schema changes into ./drizzle
npm run db:migrate   # drizzle-kit: apply migrations to DATABASE_URL
npm run db:view      # drizzle-kit studio
npm run db:test      # generate + migrate + test

docker compose up -d db   # Local Postgres 17 (uses DATABASE_HOST_PORT, DATABASE_PASSWORD)
```

## Environment

`env.ts` (repo root) calls `process.loadEnvFile("./.env.local")` and throws at import time if any required variable is missing: `DATABASE_URL`, `DATABASE_PASSWORD`, `AUTH_SECRET`, `AUTH_GITHUB_ID`, `AUTH_GITHUB_SECRET`. Anything importing `@/db` or `drizzle.config.ts` (including tests and drizzle-kit commands) needs a complete `.env.local`. `compose.yaml` additionally reads `DATABASE_HOST_PORT`.

## Architecture

**Waitlisters** is a virtual queue system for office hours: students join class queues and see their position/wait; instructors manage queues from a dashboard. Early development — much of the UI is TODO stubs.

Stack (Node 22, see `.nvmrc`): Next.js 16 App Router, React 19, TypeScript (strict, `@/*` → `src/*`), Tailwind CSS 4, Drizzle ORM on Postgres (`postgres` driver), Auth.js v5 (`next-auth` beta), Vitest. Prettier with `prettier-plugin-tailwindcss`.

### Data layer (`src/db`)

- `src/db/index.ts` exports the single `db` Drizzle client, created with `casing: "snake_case"` (camelCase TS keys map to snake_case columns automatically — don't name columns explicitly). `drizzle.config.ts` uses the same casing.
- `src/db/schema/` holds table definitions; `schema/index.ts` re-exports them as the `schema` object. New schema files must be added there to be picked up by the relational client. Each table exports `New<X>` / `<X>` types via `$inferInsert` / `$inferSelect`.
- Domain model: `users` is the base table; `instructors` and `students` are 1:1 extensions keyed by `userId` (cascade delete). `classes` link to them via join tables `instructors_classes` (with `instructorRole` enum: main / co-instructor / TA) and `students_classes`. IDs are identity columns starting at 100.
- `src/db/query/<table>.ts` contains query functions. Convention: return `undefined` (not throw) on not-found or insert conflict (`onConflictDoNothing`), and document with JSDoc.
- After schema changes, run `db:generate` and commit the generated files in `./drizzle`.

### Auth

- `src/auth.ts` configures NextAuth with the GitHub provider and exports `handlers`, `auth`, `signIn`, `signOut`; mounted at `src/app/api/auth/[...nextauth]/route.ts`.
- `@/auth` is server-only. Client components receive server actions as props (e.g. `LoginPage` passes `OAuthLogin` into the client `LoginForm`). Server actions live in `src/actions/index.ts`.
- Email/password login (`loginUser`) is not implemented; `users.hashedPassword` is intended to use argon2 (dependency installed). GitHub OAuth users are not yet persisted to the `users` table.
- `next.config.ts` allowlists `avatars.githubusercontent.com` for `next/image`.

### Routing

Use the helpers in `src/paths.ts` instead of hard-coded URLs. Dashboard routes are `/dashboard/[userid]` and `/dashboard/[userid]/[classid]/{instructor|student}`. The root layout wraps every page with `Header` / `Footer`.

### Tests

Tests live in `tests/` and run against the real database from `DATABASE_URL` — migrations must be applied first, and `tests/db/users.test.ts` deletes **all** rows from `users` after each test. Don't point it at a database with data you care about. Vitest config is `vite.config.ts` (provides the `@` alias).

## Standards

Prioritize readability over cleverness.
