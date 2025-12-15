import { describe, it, expect, beforeEach, vi } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useTasksStore } from '@/stores/tasks_store'
import * as api from '@/api/tasks_api'

describe('TasksStore', () => {
  beforeEach(() => setActivePinia(createPinia()))

  it('sets finished_at when task moves to DONE and clears when reopened', async () => {
    const store = useTasksStore()
    store.tasksByProject[1] = [{ id: 1, project_id: 1, title: 't', status: 'IN_PROGRESS', priority: 'MEDIUM', created_at: new Date().toISOString() } as any]

    vi.spyOn(api, 'changeTaskStatus').mockResolvedValue({ data: { ...store.tasksByProject[1][0], status: 'DONE', finished_at: new Date().toISOString() } })

    await store.changeTaskStatus(1, 1, 'DONE')
    expect(store.tasksByProject[1][0].status).toBe('DONE')
    expect(store.tasksByProject[1][0].finished_at).toBeTruthy()

    vi.spyOn(api, 'changeTaskStatus').mockResolvedValue({ data: { ...store.tasksByProject[1][0], status: 'IN_PROGRESS', finished_at: null } })
    await store.changeTaskStatus(1, 1, 'IN_PROGRESS')
    expect(store.tasksByProject[1][0].status).toBe('IN_PROGRESS')
    expect(store.tasksByProject[1][0].finished_at).toBeNull()
  })
})
