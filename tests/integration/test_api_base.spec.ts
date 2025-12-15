import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { server } from '@/mocks/server'
import { rest } from 'msw'
import { useTasksStore } from '@/stores/tasks_store'

describe('TEST_API_BASE override', () => {
  const BASE = 'http://127.0.0.1:9876'

  beforeEach(() => {
    // set the global TEST_API_BASE that `http.ts` will read when building requests
    ;(globalThis as any).TEST_API_BASE = BASE
    setActivePinia(createPinia())
  })

  afterEach(() => {
    // clean up
    delete (globalThis as any).TEST_API_BASE
    server.resetHandlers()
  })

  it('intercepts requests when TEST_API_BASE is set (success case)', async () => {
    // register a handler that matches the overridden base
    server.use(
      rest.post(`${BASE}/api/projects/:projectId/tasks`, (req, res, ctx) => {
        const projectId = parseInt(req.params.projectId as string, 10)
        const body = req.body as any
        const created = {
          id: 9999,
          project_id: projectId,
          title: body.title || 'Untitled',
          status: 'BACKLOG',
          priority: 'MEDIUM',
          assignee_user_id: null,
          created_at: new Date().toISOString(),
          finished_at: null
        }
        return res(ctx.status(201), ctx.json({ data: created }))
      })
    )

    const store = useTasksStore()
    store.tasksByProject[42] = []

    const created = await store.createTask(42, { title: 'Via TEST_API_BASE' })
    expect(created).toBeTruthy()
    expect(created.title).toBe('Via TEST_API_BASE')
    expect(store.tasksByProject[42].length).toBe(1)
  })

  it('intercepts requests when TEST_API_BASE is set (conflict case)', async () => {
    server.use(
      rest.post(`${BASE}/api/projects/:projectId/tasks`, (req, res, ctx) => {
        return res(ctx.status(409), ctx.json({ error_code: 'project_read_only', message: 'read only', details: {} }))
      })
    )

    const store = useTasksStore()
    store.tasksByProject[1] = []

    let caught: any = null
    try {
      await store.createTask(1, { title: 'Should fail' })
    } catch (e) {
      caught = e
    }

    expect(caught).toBeTruthy()
    expect(caught.error_code).toBe('project_read_only')
    expect(store.tasksByProject[1].length).toBe(0)
  })
})
