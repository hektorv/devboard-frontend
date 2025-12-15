import { describe, it, expect, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { server } from '@/mocks/server'
import { patchTaskStatusOk, patchTaskStatusConflict } from '@/mocks/handlers'
import { useTasksStore } from '@/stores/tasks_store'

describe('Task status change (MSW) integration', () => {
  beforeEach(() => setActivePinia(createPinia()))

  it('applies status change successfully when API returns 200', async () => {
    server.use(patchTaskStatusOk)

    const store = useTasksStore()
    store.tasksByProject[2] = [{ id: 101, project_id: 2, title: 'T1', status: 'BACKLOG', created_at: new Date().toISOString() }]

    await store.changeTaskStatus(2, 101, 'IN_PROGRESS')

    expect(store.tasksByProject[2][0].status).toBe('IN_PROGRESS')
  })

  it('reverts optimistic status change when API returns 409', async () => {
    server.use(patchTaskStatusConflict)

    const store = useTasksStore()
    store.tasksByProject[1] = [{ id: 11, project_id: 1, title: 'Blocked', status: 'BACKLOG', created_at: new Date().toISOString() }]

    let caught: any = null
    try {
      await store.changeTaskStatus(1, 11, 'IN_PROGRESS')
    } catch (e) {
      caught = e
    }

    expect(caught).toBeTruthy()
    expect(store.tasksByProject[1][0].status).toBe('BACKLOG')
  })
})
