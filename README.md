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

## Notes
- The API wrapper uses `fetch` (`src/api/http.ts`).
- Styles tokens are in `src/styles.css`.

## Contributing

Follow TDD: write a failing test in `tests/`, implement code, run `npm run test:watch` until green, then refactor.
