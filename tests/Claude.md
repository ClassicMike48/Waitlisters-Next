# Testing 

## Conventions
- A single test file can be run directly with vitest, e.g. `npx vitest run tests/db/users.test.ts`.

- To create a fresh test database with the current schema run db:new from @../package.json. 

- Avoid using mocks to the extent possible. Refactor functions to make business logic more easily testable without them.

- Create a new testing DB when testing new features especially when schema files are modified and and migrations are created. 