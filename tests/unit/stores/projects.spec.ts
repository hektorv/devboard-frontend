import { describe, it, expect, beforeEach, vi } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useProjectsStore } from '@/stores/projects_store'
import * as api from '@/api/projects_api'

describe('ProjectsStore', () => {
  beforeEach(() => setActivePinia(createPinia()))

  it('sets finished_at when project archived and clears when reopened', async () => {
    const store = useProjectsStore()
    store.projects = [{ id: 1, name: 'P', status: 'ACTIVE', created_at: new Date().toISOString(), description: '' }]
    store.setCurrentProject(1)
    // mock API: change status to ARCHIVED returns project with finished_at
    vi.spyOn(api, 'changeProjectStatus').mockResolvedValue({ data: { ...store.projects[0], status: 'ARCHIVED', finished_at: new Date().toISOString() } })

    // call the store action which should update the store with the response
    await store.changeProjectStatus(1, 'ARCHIVED')
    expect(store.projects[0].status).toBe('ARCHIVED')
    expect(store.projects[0].finished_at).toBeTruthy()

    // reopen
    vi.spyOn(api, 'changeProjectStatus').mockResolvedValue({ data: { ...store.projects[0], status: 'ACTIVE', finished_at: null } })
    await store.changeProjectStatus(1, 'ACTIVE')
    expect(store.projects[0].status).toBe('ACTIVE')
    expect(store.projects[0].finished_at).toBeNull()
  })

  it('updates project successfully and reverts on error', async () => {
    const store = useProjectsStore()
    store.projects = [{ id: 3, name: 'Old', status: 'ACTIVE', created_at: new Date().toISOString(), description: '' }]

    // success case
    vi.spyOn(api, 'updateProject').mockResolvedValue({ data: { ...store.projects[0], name: 'New' } })
    const res = await store.updateProject(3, { name: 'New' })
    expect(res).toBeTruthy()
    expect(store.projects[0].name).toBe('New')

    // revert on error
    vi.spyOn(api, 'updateProject').mockRejectedValue({ error_code: 'project_read_only' })
    let caught: any = null
    try {
      await store.updateProject(3, { name: 'Bad' })
    } catch (e) {
      caught = e
    }

    expect(caught).toBeTruthy()
    expect(store.projects[0].name).toBe('New')
  })

  it('reverts optimistic update when API fails', async () => {
    const store = useProjectsStore()
    store.projects = [{ id: 2, name: 'P2', status: 'ACTIVE', created_at: new Date().toISOString(), description: '' }]

    vi.spyOn(api, 'changeProjectStatus').mockRejectedValue({ error_code: 'project_read_only' })

    await expect(store.changeProjectStatus(2, 'ARCHIVED')).rejects.toBeTruthy()
    // store should have reverted to original status
    expect(store.projects[0].status).toBe('ACTIVE')
  })
})
