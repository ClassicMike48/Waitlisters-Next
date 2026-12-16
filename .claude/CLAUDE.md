# CLAUDE.md

- This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.
- This project's **Modern Web Guidance** Baseline target is Baseline Widely available

## Commands

- Refer to @package.json for project commands.
- If a test database doesn't exist for testing, run `npm run db:new` to create a new database for testing. 

## Style Guide

- After edits run ESLint on project
- Prefer camelCase TS variable names over snake_case

## Architecture

**Waitlisters** is a virtual queue management system for office hours. Students join digital queues, view their position and estimated wait times, and get notified when it's their turn. Instructors manage queues through a dashboard.

### Path aliases

`tsconfig.json` and `vite.config.ts` define two different alias sets — be aware which file resolution a given import is using:

- `@/*` → `./src/*` (used everywhere, in both app code and vitest)
- `@*` → `./*` (tsconfig only, resolves from the repo root) — this is how `src/lib/db/index.ts` and `drizzle.config.ts` import `@env` → `./env.ts`, and how a few files reach directly into `@node_modules/...` for types/helpers that aren't otherwise exported from a package's public entrypoint

### Config and environment

`env.ts` at the repo root (not under `src/`) is the single source of env config. It calls `process.loadEnvFile("./.env.local")` itself and exports `dbConfig`/`authConfig`, throwing at import time if a required variable is missing. Import it as `@env` rather than reading `process.env` directly elsewhere.

### Database layer (`src/lib/db`, `drizzle/migrations/`)

### Auth (`src/lib/auth`, `src/actions`)

- `.agents/skills/` (tracked via `skills-lock.json`) contains better-auth's own imported skills (best practices, email/password, organization, two-factor) — consult these for better-auth-specific questions rather than general knowledge, since the library's APIs shift between versions.
