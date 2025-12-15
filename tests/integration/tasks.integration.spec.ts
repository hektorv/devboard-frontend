import { describe, it, expect } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { server } from '@/mocks/server'
import { postCreateTaskConflict, postCreateTaskOk } from '@/mocks/handlers'
import { useTasksStore } from '@/stores/tasks_store'

describe('Tasks integration (MSW)', () => {
  beforeEach(() => setActivePinia(createPinia()))

  it('returns 409 project_read_only when creating a task in archived project', async () => {
    // arrange: override handler to return conflict
    server.use(postCreateTaskConflict)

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

  it('creates task successfully when API returns 201', async () => {
    server.use(postCreateTaskOk)

    const store = useTasksStore()
    store.tasksByProject[2] = []

    const created = await store.createTask(2, { title: 'New Task', priority: 'HIGH' })
    expect(created).toBeTruthy()
    expect(created.title).toBe('New Task')
    expect(store.tasksByProject[2].length).toBe(1)
  })
})
