# Class Join Codes

**Status:** Design agreed, not yet implemented
**Date:** 2026-11-30
**Branch:** `role`

## Goal

When an instructor creates a class, the class gets a join code. Students enter that code to enroll in the class as students.

## Current state

- `classesTable.joinCode` already exists (`src/lib/db/schema/users.ts`): `varchar(6)`, unique, filled by `$defaultFn(generateJoinCode)`.
- `generateJoinCode` (`src/lib/db/util/util.ts`) uses `node:crypto` `randomInt`. Its alphabet is `[A-Za-z0-9]` (62 characters, case-sensitive), defined in `src/lib/db/schema/constants.ts`.
- `createClassWithInstructor` (`src/lib/db/query/classes.ts`) retries up to 5 times on a `classes_joinCode_unique` violation. Each attempt inserts the class and the `main` `instructors_classes` row in one transaction.
- `createClass` (`src/actions/class.ts`) redirects to `/dashboard/{userId}/{classId}/instructor`. That page and the student class page are stubs.
- The UI never shows the join code. The `InstructorClass` and `StudentClass` query types leave it out.
- Nothing looks up a class by join code or inserts into `students_classes`.
- One user can be both an instructor and a student. Each role is a row in its own table (`instructors`, `students`).
- `src/proxy.ts` only checks the session and that the URL `userId` matches the session user. It leaves class-level access checks to the pages, and no page does them yet.
- There is no rate limiting anywhere. better-auth only has the `nextCookies()` plugin.

## Design

### Code format

- 6 characters from the alphabet `ABCDEFGHJKMNPQRSTUVWXYZ23456789`: uppercase only, with look-alike characters (`O`/`0`, `I`/`l`/`1`) removed. That is about 887M possible codes.
- Update `joinCodeAlphabet` in `src/lib/db/schema/constants.ts`. `joinCodeLength` stays at 6.
- Before lookup, student input is trimmed and uppercased, then checked with Zod against the alphabet and length. Badly formed input never reaches the database.
- Keep the existing collision retry in `createClassWithInstructor`.
- Reset the dev and test databases. Nothing is in production, so existing mixed-case codes are not migrated.

### Lifecycle

- No expiry.
- No open/closed enrollment switch.
- The `main` instructor can regenerate the code:
  - A Headless UI confirm dialog comes first: "The current code will stop working. Enrolled students stay enrolled."
  - The old code stops working immediately.
  - Students already enrolled stay enrolled.
  - Regenerating uses the same unique-violation retry approach as class creation.

### Instructor side

- `src/app/dashboard/[userid]/[classid]/instructor/page.tsx`:
  - Access check: the user must have an `instructors_classes` row for this class, or the page returns 404.
  - The join code section renders only for `instructorRole === "main"`:
    - The code.
    - A copy button (Clipboard API).
    - A Regenerate button that opens the confirm dialog.
  - Leave a `TODO` about letting other roles see the code (for example, a per-class setting for co-instructors and TAs).
- The dashboard `InstructorCard` list does **not** show codes.
- Creating a class already redirects to this page, so the instructor sees the code right away.

### Student side

- `StudentCard` on the dashboard gets a "Join class" button. It opens a Headless UI dialog styled like `CreateClassForm` (`useActionState` plus a server action).
- Join server action (follows the existing `src/actions` pattern):
  1. Get the session, or redirect to login. Take `userId` from the session only.
  2. Validate and normalize the code with Zod (trim, uppercase, alphabet and length).
  3. Refuse users without a student profile.
  4. Look up the class by code. If none is found, show "No class found with that code".
  5. If the user is an instructor of that class (any role), refuse with "You're already an instructor of this class".
  6. Insert into `students_classes`. If the student is already enrolled, treat it as success and change nothing.
  7. Redirect (outside try/catch) to `/dashboard/{userId}/{classId}/student`.
  8. `// TODO: rate-limit join attempts (brute-force protection)`.
- Students are enrolled right away, with no approval step.
- `src/app/dashboard/[userid]/[classid]/student/page.tsx` access check: the user must have a `students_classes` row for this class, or the page returns 404.
- Students never see the code after joining.

### Out of scope for v1

- Rate limiting and brute-force protection (TODO in the join action).
- Shareable join links such as `/join/ABC123`.
- Letting non-`main` roles see or regenerate the code.
- Enrollment approval.
- Open/closed enrollment switch.
- Code expiry.

### Tests

- `tests/db/join-code.test.ts`: update the regex to the new alphabet.
- Join action:
  - A valid code.
  - Lowercase input with spaces around it.
  - An unknown code.
  - Already enrolled (succeeds, no change).
  - No student profile (refused).
  - The user is an instructor of the class (refused).
- Regenerate action:
  - `main` succeeds.
  - `co-instructor`, `TA` and non-members are refused.
  - The old code no longer finds the class.
- Follow the existing style in `tests/actions` and `tests/db`.

## Agreed answers

| #   | Question | Answer |
| --- | --- | --- |
| Q1  | Code alphabet and case | **(b)** Uppercase only, look-alikes removed (`ABCDEFGHJKMNPQRSTUVWXYZ23456789`), 6 characters. Input trimmed and uppercased. |
| Q2  | Code lifecycle | **(b)** Can be regenerated. The old code stops working and enrolled students stay. No expiry. |
| Q3  | Open/closed enrollment switch | **No.** Not in v1. |
| Q4  | Approval on join | **Enrolled right away.** |
| Q5  | Re-entering a code when already enrolled | **Yes.** Success with no change, then redirect to the class page. |
| Q6  | Who can see the code | **Only `main`** by default. |
| Q7  | Brute-force protection | Important, but **left as a TODO** for now. |
| Q8  | Meaning of "by default" | **Yes.** Hard-coded main-only for v1, with a TODO to let other roles see it later. |
| Q9  | Who can regenerate | **Yes.** `main` only. |
| Q10 | Where the instructor sees the code | **Yes.** On the instructor class page, with copy and Regenerate buttons and a class-membership access check. Not on `InstructorCard`. |
| Q11 | Regenerate confirmation dialog | **Yes.** |
| Q12 | Where students enter the code | **Yes.** A "Join class" dialog on `StudentCard`, redirecting to the student class page. |
| Q13 | Shareable join link (`/join/CODE`) | **No.** Not in v1. |
| Q14 | Instructor of the class entering its code | **Yes, reject** with "You're already an instructor of this class". |
| Q15 | Invalid-code message and input validation | **Yes.** Generic "No class found with that code". Zod validates after normalizing. |
| Q16 | Existing mixed-case codes | **Yes, reset** the dev and test databases. No data migration. |
| Q17 | Enrollment check on the student class page | **Yes.** Only enrolled students can open it, everyone else gets a 404. |
| Q18 | Test coverage | **Yes.** Join, regenerate and generator tests as listed above. |
