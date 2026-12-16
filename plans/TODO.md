# TODO: `role` → `main` PR review findings

Review of `git diff main...role` (33 commits, 71 files). No blocking issues found.
`npm run lint` passes. `tsc --noEmit` and `npm run test` have not been run yet.

## Before opening the PR

- [ ] Run `tsc --noEmit` and `npm run test` against a fresh `db:new` database.

## Fix before merging

- [ ] **Class IDs above the Postgres `integer` max cause a 500 error.**
  - `src/lib/paths.ts:27-30` (`parseClassId`) accepts any safe integer.
  - `src/actions/class.ts:91` uses `z.coerce.number().int().positive()` with no upper bound.
  - Failure: `/dashboard/<me>/3000000000/instructor` throws an out-of-range error instead of calling `notFound()`. In `regenerateClassJoinCode`, the value reaches `getInstructorRoleInClass` (`class.ts:98`) outside the try/catch, so the action throws instead of returning `{ message }`.
  - Fix: cap both checks at `2_147_483_647`, or have the action reuse `parseClassId`.
- [ ] **Typed text in the Create-class dialog is almost invisible.**
  - `src/components/Instructor/CreateClassForm.tsx:47,63` uses `text-gray-300/30` inside a `bg-white` dialog (line 38). The class was copied from `LoginForm`, which has a dark background.
  - Fix: remove the class (the dialog panel already sets `text-black`).

## Should fix or decide

- [x] **The "only main can see or regenerate the join code" rule is written twice.** Fixed with `canManageJoinCode` in `src/lib/permissions.ts`.
  - `src/app/dashboard/[userid]/[classid]/instructor/page.tsx:25` (`=== "main"`) and `src/actions/class.ts:99` (`!== "main"`).
  - The planned change to let co-instructors and TAs see the code would need both places updated. If only one changes, the UI and the action disagree.
  - Fix: add one shared predicate next to `InstructorRole`, e.g. `canManageJoinCode(role)`, and test it.
- [ ] **Migrations add required columns with no database default.**
  - `drizzle/migrations/0001_curvy_hellfire_club.sql` (`username text NOT NULL`) and `0005_amazing_gambit.sql` (`join_code varchar(6) NOT NULL`). `$defaultFn(generateJoinCode)` runs only in JS.
  - Failure: `db:migrate` fails on any database that already has rows in `instructors`, `students` or `classes`. Main has no app path that creates these rows, so only hand-seeded local databases are affected.
  - Migration 0006 adds `classes.main_instructor_id NOT NULL` with no backfill, so it fails the same way on a database that has classes.
  - Fix: note in the PR description that local databases need `db:new`. Optionally merge migrations 0001–0006 into one regenerated migration before they reach main.
  - Reset any local database that had the deleted commit 57015f4's migration 0006 (`0006_cynical_stranger`) applied: the new 0006 still runs, because drizzle decides by migration timestamp and the new one is later, but it fails at `DROP CONSTRAINT "classes_name_unique"` because the old migration already dropped it. Run `db:new`.
- [ ] **Join codes can be brute-forced.**
  - `src/actions/enrollment.ts:17` has a TODO for rate limiting. There are 31^6 ≈ 887M codes, and a guess that matches any class succeeds.
  - better-auth's rate limiter only covers its own endpoints, so this needs a per-user attempt counter.
  - Not required for this PR. File an issue so it isn't lost.
- [ ] **The future "add co-instructor/TA" action must reject the class's main instructor.**
  - The main instructor is `classes.mainInstructorId`. A `class_staff` row for the same instructor and class would give them two roles, and the database doesn't prevent it.

## Nits

- [ ] **Constraint names are hard-coded string literals** in `src/lib/db/util/join-code.ts:49`, `src/actions/class.ts:71`, `src/actions/instructor.ts:50` and `src/actions/student.ts:50`. If drizzle-kit renames constraints, the join-code retry stops working without any error. Export the names as constants from `schema/constants.ts`.
- [ ] **The join-code retry in class creation depends on `$defaultFn`.** `createClassForInstructor` (`query/classes.ts:109-122`) relies on it to generate a new code on each retry. Passing `joinCode: generateJoinCode()` explicitly would make that visible, as `regenerateJoinCode` already does.
- [ ] **Some database reads sit outside the try/catch** (`class.ts:33,98`, `enrollment.ts:32`). They throw to the error page, while later calls in the same actions return `genericErrorMessage`.
- [ ] **Usernames are unique case-sensitively** (`schema/users.ts:26,41`), and instructor and student names are separate namespaces. Revisit once instructors see student names in queues.
- [ ] **Out-of-date docs:**
  - `.claude/CLAUDE.md:33` says `drizzle.config.ts` imports `@env`, but it imports `./env`.
  - `tests/CLAUDE.md:5` mentions `tests/db/users.test.ts`, which doesn't exist.
  - `.claude/CLAUDE.md:39` has an empty "Database layer" heading. Point it to `src/lib/db/CLAUDE.md` or remove it.
- [ ] **Relative imports:** `src/lib/db/schema/index.ts:3` and `schema/users.ts:10` use `../../auth/auth-schema`. Switch to `@/lib/auth/auth-schema`.
- [ ] **Invisible character:** `src/components/CopyButton.tsx:29` contains a literal non-breaking space (U+00A0).
- [ ] **Misplaced tests:** `tests/db/join-code-retry.test.ts` and `tests/db/join-code.test.ts` don't use the database but live in `tests/db/`.
- [ ] **History:** the branch has `WIP:` commits and a plan file that was added and later removed (`bb8ade6`). Consider a squash merge.
