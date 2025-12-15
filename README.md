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

Run tests (Vitest):

```bash
npm run test
npm run test:watch
```

## TDD workflow
Follow `docs/test-plan.md` for the TDD approach. Tests live in `tests/` and unit tests for stores are a high priority.

## Notes
- The API wrapper uses `fetch` (`src/api/http.ts`).
- Styles tokens are in `src/styles.css`.

## Contributing

Follow TDD: write a failing test in `tests/`, implement code, run `npm run test:watch` until green, then refactor.
