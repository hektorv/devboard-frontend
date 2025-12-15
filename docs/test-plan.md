# DevBoard — Test Plan (TDD) (v0.1)

## Preamble ✨
Este documento define el plan de pruebas siguiendo TDD para el frontend de DevBoard (Vue + Pinia). Contiene la estrategia de pruebas, priorización, casos de aceptación (mapeados a SRD/backlog), ejemplos de tests (Vitest + Testing Library + MSW), y recomendaciones para tests de contrato e integración con el backend FastAPI.

---

## Principios de TDD aplicados
- Red → Escribe un test que falle (un sólo comportamiento / una aserción).
- Green → Implementa la solución mínima para que el test pase.
- Refactor → Limpia el código manteniendo los tests pasando.

Pequeños ciclos (5–15 minutos) para cada micro-función/acción.

---

## Niveles de pruebas (prioridad y scope)
1. Unit tests (alta prioridad)
   - Stores (Pinia): acciones, getters y side effects (calls to API wrapper mocked).
   - Utils: mapping, formatting, validation helpers.
   - API wrapper (`src/api/http.ts`): parsing of ErrorResponse, abort behavior.

2. Integration / Component tests (media prioridad)
   - Components + stores together, e.g., `BoardView` + `TasksStore` (mock network using MSW).
   - Task modal: form submit -> store action -> API call mocked -> UI updated.
   
   ### MSW and TEST_API_BASE note ⚠️

   - Node-based test environments (Vitest/Jest running under Node) make HTTP requests using absolute URLs (e.g., `http://localhost/api/...`). MSW handlers must match the request origin to intercept these requests in Node.
   - The test harness supports configuring the API origin via `TEST_API_BASE`. The MSW handlers in `src/mocks/handlers.ts` derive their base origin from `globalThis.TEST_API_BASE` (preferred) or `process.env.TEST_API_BASE`, defaulting to `http://localhost`.
   - If your CI environment uses a different host or port for API interactions, set `TEST_API_BASE` in the CI environment (or set `globalThis.TEST_API_BASE` in test bootstrap) so MSW handlers will match and intercept requests correctly.

   Example (GitHub Actions):

   ```yaml
   env:
     TEST_API_BASE: http://127.0.0.1:3000
   steps:
     - name: Run tests
       run: npm test --silent
   ```

3. Contract tests (alta prioridad for rules)
   - Tests against the real backend (or a staging backend) validating *business rules* in the OAS (e.g., creating a task for an archived project returns 409 with `error_code: project_read_only`).
   - Tools: Schemathesis, Dredd, or custom tests using OpenAPI client + Vitest.

4. E2E tests (medium / lower priority initially)
   - Full flows in a browser (Playwright or Cypress): create project, create tasks, move tasks on board, assert `finished_at` and state handling.

5. Accessibility tests (ongoing)
   - Axe or Playwright accessibility checks
   - Keyboard navigation tests with Testing Library / Playwright

---

## Test coverage targets
- Unit tests: >= 80% overall; critical modules: 95% (stores and API wrapper).
- Integration: cover all acceptance criteria from SRD/backlog stories.
- Contract: 100% of business rules in backlog (US-04.3/US-04.4).

---

## Prioritized test list (start here) 🧭
1. (Unit) `ProjectsStore.changeProjectStatus` obeys `finished_at` policy:
   - Given status -> ARCHIVED => `finished_at` not null
   - Reopen -> `finished_at` cleared
2. (Unit) `TasksStore.changeTaskStatus` sets/clears `finished_at` when moving to/from DONE.
3. (Contract) Creating a task in an ARCHIVED or ON_HOLD project returns `409` with `error_code: project_read_only`.
4. (Unit) `UsersStore.deactivateUser` causes UI selector to filter out inactive users (activeUsers getter).
5. (Contract) Assigning an inactive user when creating/updating a task returns `409` with `error_code: user_inactive`.
6. (Integration) Drag & drop a task from BACKLOG -> IN_PROGRESS triggers status change call and updates store; on 409 revert and show error dialog.
7. (Unit) API wrapper parses `ErrorResponse` and surface `error_code` and `message`.
8. (Contract) Deleting a project with tasks returns `409` with `error_code: project_has_tasks`.
9. (Integration/E2E) Concurrency scenario: simulate concurrent update and expect 409 `version_mismatch` (if backend supports versioning) or define expected behavior.
10. (Accessibility) Modal focus trap and keyboard submission tests for Task modal.

---

## Acceptance tests (Given / When / Then) — derived from SRD / backlog
- US-04.3 (finished_at)
  - Given a task not DONE
  - When the task is changed to DONE
  - Then the `finished_at` is set (ISO-8601 UTC)
  - Given a task DONE with `finished_at`
  - When task moves to BACKLOG/IN_PROGRESS
  - Then `finished_at` is cleared
  - Similar for project => ARCHIVED sets, reopening clears.

- US-04.4 (project-state operations)
  - Given a project in ARCHIVED or ON_HOLD
  - When a create/edit/delete or status-change action for tasks is attempted
  - Then API responds with 409 `project_read_only` and UI shows a dialog.

---

## Test data & fixtures
- Use deterministic fixtures with minimal attributes: project (id, name, status), task (id, project_id, title, status, priority, assignee_user_id), user (id, display_name, is_active).
- Provide helper factories in `tests/helpers` for quick object creation (e.g., `makeProject({ status: 'ARCHIVED' })`).

---

## Tools & stack recommendations
- Unit & integration: Vitest, @testing-library/vue
- Mocking network in tests: MSW (Mock Service Worker)
- E2E: Playwright (fast) or Cypress
- Accessibility: axe-core + Playwright or jest-axe for unit/component tests
- Contract testing: Schemathesis or Dredd, or a small Vitest suite that calls real backend endpoints using the OAS.

---

## Example test snippets

### 1) Unit test (Vitest) — TasksStore sets finished_at
```ts
import { describe, it, expect, vi } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useTasksStore } from '@/stores/tasks_store'
import * as api from '@/api/tasks_api'

describe('TasksStore', () => {
  beforeEach(()=> setActivePinia(createPinia()))

  it('sets finished_at when status -> DONE', async () => {
    const store = useTasksStore()
    // seed a task
    store.tasksByProject[1] = [{ id: 1, project_id: 1, title: 't', status: 'IN_PROGRESS', created_at: new Date().toISOString() }]

    // mock API
    vi.spyOn(api, 'changeTaskStatus').mockResolvedValue({ data: { ...store.tasksByProject[1][0], status: 'DONE', finished_at: new Date().toISOString() }})

    await store.changeTaskStatus(1, 1, 'DONE')

    expect(store.tasksByProject[1][0].status).toBe('DONE')
    expect(store.tasksByProject[1][0].finished_at).toBeTruthy()
  })
})
```

### 2) Contract test example (Vitest calling real backend)
```ts
import { test } from 'vitest'
import fetch from 'node-fetch'

test('creating a task in archived project returns 409 project_read_only', async () => {
  const res = await fetch('http://localhost:5000/api/projects/123/tasks', { method: 'POST', body: JSON.stringify({ title: 'x' }), headers: { 'Content-Type': 'application/json' }})
  expect(res.status).toBe(409)
  const body = await res.json()
  expect(body.error_code).toBe('project_read_only')
})
```

> Tip: run contract tests in a dedicated job or stage to avoid flakiness; provide a `TEST_API_BASE` env var.

---

## CI integration
- Steps in pipeline:
  1. Install dependencies
  2. Run lint
  3. Run unit tests (fast)
  4. Run integration tests with MSW (deterministic)
  5. Optionally run contract tests against staging (separate job, gated)
  6. Run e2e in a matrix or nightly job (since E2E are slower)

- Failure policy: contract tests must be green before merging changes that affect business rules.

---

## TDD workflow & conventions for the team
- Branch per feature / story.
- Start by writing the acceptance/unit test linked to the story ID (e.g., `US-04.3.finished_at_spec.ts`).
- Commits: small and focused, prefix tests with `test:` and implementation with `feat:`/`fix:`.
- PRs must include tests demonstrating behavior and update docs if behavior changes.

---

## Metrics & reporting
- Add coverage summary to CI artifacts and fail if unit coverage for `stores/` drops below 90%.
- Track contract test results over time and alert on regressions.

---

## Next immediate tasks (actionable)
1. Create base test harness (Vitest + @testing-library/vue + MSW) and a sample passing test. ✅
2. Add the high priority unit tests (ProjectsStore finished_at, TasksStore finished_at). ✅
3. Add contract tests for US-04.3 and US-04.4 (run against local FastAPI dev server). ✅
4. Integrate contract tests into CI (optional gated job).

---

## Appendix: mapping acceptance tests → files (suggested)
- US-04.3: `tests/contract/us-04.3.finished_at.spec.ts` and `tests/unit/stores/projects.spec.ts`
- US-04.4: `tests/contract/us-04.4.project-state.spec.ts` and `tests/unit/stores/tasks_blocked.spec.ts`

