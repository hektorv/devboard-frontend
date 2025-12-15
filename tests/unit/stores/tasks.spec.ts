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

  it('updates task successfully and reverts on error', async () => {
    const store = useTasksStore()
    store.tasksByProject[10] = [{ id: 10, project_id: 10, title: 'Old', status: 'BACKLOG', created_at: new Date().toISOString() } as any]

    // success case
    vi.spyOn(api, 'updateTask').mockResolvedValue({ data: { ...store.tasksByProject[10][0], title: 'New' } })
    const res = await store.updateTask(10, 10, { title: 'New' })
    expect(res).toBeTruthy()
    expect(store.tasksByProject[10][0].title).toBe('New')

    // revert on error
    vi.spyOn(api, 'updateTask').mockRejectedValue({ error_code: 'project_read_only' })
    let caught: any = null
    try {
      await store.updateTask(10, 10, { title: 'Bad' })
    } catch (e) {
      caught = e
    }
    expect(caught).toBeTruthy()
    expect(store.tasksByProject[10][0].title).toBe('New')
  })

  it('deletes task successfully and reverts on error', async () => {
    const store = useTasksStore()
    store.tasksByProject[11] = [{ id: 11, project_id: 11, title: 'ToDelete', status: 'BACKLOG', created_at: new Date().toISOString() } as any]

    // success
    vi.spyOn(api, 'deleteTask').mockResolvedValue({})
    await store.deleteTask(11, 11)
    expect((store.tasksByProject[11] || []).length).toBe(0)

    // revert on error
    store.tasksByProject[12] = [{ id: 12, project_id: 12, title: 'KeepMe', status: 'BACKLOG', created_at: new Date().toISOString() } as any]
    vi.spyOn(api, 'deleteTask').mockRejectedValue({ error_code: 'project_read_only' })
    let caught: any = null
    try {
      await store.deleteTask(12, 12)
    } catch (e) {
      caught = e
    }
    expect(caught).toBeTruthy()
    expect(store.tasksByProject[12][0].title).toBe('KeepMe')
  })

  it('prevents creating a task on an ARCHIVED project (client-side guard)', async () => {
    const store = useTasksStore()
    // populate projects store with an archived project
    const { useProjectsStore } = await import('@/stores/projects_store')
    const pstore = useProjectsStore()
    pstore.projects = [{ id: 20, name: 'arch', status: 'ARCHIVED', created_at: new Date().toISOString() } as any]

    let caught: any = null
    try {
      await store.createTask(20, { title: 'not allowed' })
    } catch (e) {
      caught = e
    }
    expect(caught).toBeTruthy()
    expect((store.errorByProject[20] as any).error_code).toBe('project_read_only')
  })
})
