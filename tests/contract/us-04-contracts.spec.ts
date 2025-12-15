import { test, expect } from 'vitest'

const BASE = process.env.TEST_API_BASE

if (!BASE) {
  test.skip('Contract tests skipped because TEST_API_BASE is not set', () => {})
} else {
  test('US-04.4: creating a task in an ARCHIVED project returns 409 project_read_only', async () => {
    // create a project
    const createRes = await fetch(`${BASE}/api/projects`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: 'ct-project', description: 'contract test' }) })
    expect(createRes.status).toBe(201)
    const created = await createRes.json()
    const projectId = created.data.id

    // archive the project
    const archiveRes = await fetch(`${BASE}/api/projects/${projectId}/status`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status: 'ARCHIVED' }) })
    expect(archiveRes.status).toBe(200)

    // attempt to create a task should return 409
    const taskRes = await fetch(`${BASE}/api/projects/${projectId}/tasks`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ title: 'should fail' }) })
    expect(taskRes.status).toBe(409)
    const body = await taskRes.json()
    expect(body.error_code).toBe('project_read_only')

    // cleanup: try to delete project
    await fetch(`${BASE}/api/projects/${projectId}`, { method: 'DELETE' }).catch(() => {})
  })

  test('US-04.3: changing a task to DONE sets finished_at and reopening clears it', async () => {
    // create a project
    const createRes = await fetch(`${BASE}/api/projects`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: 'ct-project-2' }) })
    expect(createRes.status).toBe(201)
    const created = await createRes.json()
    const projectId = created.data.id

    // create a task
    const createTaskRes = await fetch(`${BASE}/api/projects/${projectId}/tasks`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ title: 'ct-task' }) })
    expect([200,201]).toContain(createTaskRes.status)
    const t = await createTaskRes.json()
    const taskId = t.data.id

    // set to DONE
    // backend exposes the task status endpoint at /api/tasks/{task_id}/status (see OpenAPI)
    const doneRes = await fetch(`${BASE}/api/tasks/${taskId}/status`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status: 'DONE' }) })
    expect(doneRes.status).toBe(200)
    const doneBody = await doneRes.json()
    expect(doneBody.data.finished_at).toBeTruthy()

    // reopen to IN_PROGRESS
    const reopenRes = await fetch(`${BASE}/api/tasks/${taskId}/status`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status: 'IN_PROGRESS' }) })
    expect(reopenRes.status).toBe(200)
    const reopenBody = await reopenRes.json()
    expect(reopenBody.data.finished_at).toBeNull()

    // cleanup
    await fetch(`${BASE}/api/projects/${projectId}`, { method: 'DELETE' }).catch(() => {})
  })
}
