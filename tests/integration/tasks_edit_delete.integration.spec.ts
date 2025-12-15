import { describe, it, expect, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { server } from '@/mocks/server'
import { patchTaskOk, patchTaskConflict, deleteTaskOk, deleteTaskConflict } from '@/mocks/handlers'
import { useTasksStore } from '@/stores/tasks_store'

describe('Task edit & delete (MSW) integration', () => {
  beforeEach(() => setActivePinia(createPinia()))

  it('updates task successfully when API returns 200', async () => {
    server.use(patchTaskOk)

    const store = useTasksStore()
    store.tasksByProject[3] = [{ id: 201, project_id: 3, title: 'Before', status: 'BACKLOG', created_at: new Date().toISOString() }]

    const res = await store.updateTask(3, 201, { title: 'After' })
    expect(res).toBeTruthy()
    expect(store.tasksByProject[3][0].title).toBe('After')
  })

  it('reverts update when API returns 409', async () => {
    server.use(patchTaskConflict)

    const store = useTasksStore()
    store.tasksByProject[4] = [{ id: 301, project_id: 4, title: 'Keep', status: 'BACKLOG', created_at: new Date().toISOString() }]

    let caught: any = null
    try {
      await store.updateTask(4, 301, { title: 'Should not persist' })
    } catch (e) {
      caught = e
    }

    expect(caught).toBeTruthy()
    expect(store.tasksByProject[4][0].title).toBe('Keep')
  })

  it('deletes task successfully when API returns 204', async () => {
    server.use(deleteTaskOk)

    const store = useTasksStore()
    store.tasksByProject[5] = [{ id: 401, project_id: 5, title: 'ToDelete', status: 'BACKLOG', created_at: new Date().toISOString() }]

    await store.deleteTask(5, 401)
    expect((store.tasksByProject[5] || []).length).toBe(0)
  })

  it('reverts delete when API returns 409', async () => {
    server.use(deleteTaskConflict)

    const store = useTasksStore()
    store.tasksByProject[6] = [{ id: 501, project_id: 6, title: 'KeepMe', status: 'BACKLOG', created_at: new Date().toISOString() }]

    let caught: any = null
    try {
      await store.deleteTask(6, 501)
    } catch (e) {
      caught = e
    }

    expect(caught).toBeTruthy()
    expect(store.tasksByProject[6][0].title).toBe('KeepMe')
  })
})
