# DevBoard - Frontend (Scaffold)

This repository contains the frontend scaffold for DevBoard built with Vue 3 + Vite + Pinia.

## Quick start

Install dependencies:

```bash
npm install
```

Run dev server:

```bash
npm run dev
```

Dev server proxy (avoid CORS) ⚠️

If your backend runs on a different port (for example, `http://localhost:8000`), you can make the dev server proxy all `/api` requests to it. Start the dev server like this:

```bash
VITE_API_BASE=http://localhost:8000 npm run dev
```

This avoids CORS issues in the browser by forwarding `/api` requests to your backend as if they were same-origin.

Run tests (Vitest):

```bash
npm run test
npm run test:watch
```

## TDD workflow
Follow `docs/test-plan.md` for the TDD approach. Tests live in `tests/` and unit tests for stores are a high priority.

## Contract tests (backend) 🔒
Run contract tests against a running backend to verify business rules declared in the OpenAPI (e.g., `US-04.3`, `US-04.4`). Set `TEST_API_BASE` to your backend origin and run the tests:

```bash
# run the contract spec only
TEST_API_BASE=http://127.0.0.1:8000 npm run test -- tests/contract/us-04-contracts.spec.ts --run

# or run the whole suite (contract tests will run only if TEST_API_BASE is set)
TEST_API_BASE=http://127.0.0.1:8000 npm run test
```

Note: contract tests are gated and are intended to be run against a local or staging backend. The test harness will skip contract tests if `TEST_API_BASE` is unset.

## MSW (mocks) and test configuration 🧪
- The test suite uses MSW (Mock Service Worker) to provide deterministic integration tests. Handlers live in `src/mocks/handlers.ts` and simulate realistic API responses.
- In Node (Vitest) tests, MSW matches absolute request origins. Use `TEST_API_BASE` to make MSW handlers match requests that your code issues (the test bootstrap consults `globalThis.TEST_API_BASE` or `process.env.TEST_API_BASE`).

## Coverage 📊
We generate coverage with `c8` in CI/locally to avoid optional provider installation issues. Example:

```bash
# run tests under c8 and print a text report
npx c8 --reporter=text npm run test -- --run
```

Current target in the backlog: coverage **≥ 95%** (see `docs/backlog.md`).

## Known issues / notes ⚠️
- Creating a user uses the `display_name` field (OpenAPI). The UI normalizes several error response shapes from the backend (e.g., `{ detail: { error_code, message } }`, or validation arrays) to show friendly messages.
- Contract discrepancy discovered: **US-04.4** (creating a task in an `ARCHIVED` project) — tests expect `409` with `error_code: project_read_only`, but the current local backend returns `201` (task created). See `docs/contract-test-results.md` for reproduction and details.

## Notes
- The API wrapper uses `fetch` (`src/api/http.ts`).
- Styles tokens are in `src/styles.css`.

## Contributing

Follow TDD: write a failing test in `tests/`, implement code, run `npm run test:watch` until green, then refactor.
