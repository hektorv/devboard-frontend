Contract test run results

Date: 2025-12-15

Summary:
- Ran contract tests (US-04.3, US-04.4) against backend at http://127.0.0.1:8000.
- US-04.3 (task status DONE -> set finished_at; reopen clears it) **PASSED** (endpoint used: PATCH /api/tasks/{task_id}/status).
- US-04.4 (creating a task in an ARCHIVED project returns 409 `project_read_only`) **FAILED**: backend returns 201 and creates the task.

Reproduction (commands used):

1) Create project

```bash
curl -sS -X POST http://127.0.0.1:8000/api/projects -H 'Content-Type: application/json' -d '{"name":"ct-project-arch"}' | jq
```

2) Archive project

```bash
curl -sS -X PATCH http://127.0.0.1:8000/api/projects/<project_id>/status -H 'Content-Type: application/json' -d '{"status":"ARCHIVED"}' -w '\nHTTP_STATUS:%{http_code}\n'
```

3) Attempt to create a task (expected 409, got 201):

```bash
curl -sS -X POST http://127.0.0.1:8000/api/projects/<project_id>/tasks -H 'Content-Type: application/json' -d '{"title":"should-fail"}' -w '\nHTTP_STATUS:%{http_code}\n' -o /tmp/resp.json && jq . /tmp/resp.json
```

Observed response:
- HTTP 201 with task object in body (task created successfully)

Recommendation / Suggested server fix:
- Server should enforce business rule US-04.4: when creating a task under a project whose status is `ARCHIVED` or `ON_HOLD`, return HTTP 409 with a JSON body matching `ErrorResponse`:

```json
{ "error_code": "project_read_only", "message": "Project is read-only (ARCHIVED or ON_HOLD)", "details": {} }
```

Temporary frontend mitigation (implemented here):
- Added a client-side guard in `src/stores/tasks_store.ts` to prevent creating tasks when project status is not `ACTIVE`. This throws an `ApiError` with `error_code: project_read_only` and sets `errorByProject[projectId]` for UI handling.

Next steps:
- Open an issue in the backend repository linking this result and reproduction steps.
- Once backend fixes the behavior, re-run contract tests and ensure all contract tests are green before merging changes that rely on this rule.

Artifacts:
- Contract test file: `tests/contract/us-04-contracts.spec.ts` (contains the failing test)
- Unit test for client-side guard: `tests/unit/stores/tasks.spec.ts`

If you want, I can create a GitHub issue draft and/or a small PR template for the backend team. Let me know how you'd like to proceed.
