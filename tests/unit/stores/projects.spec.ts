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

  it('deletes project and reverts on error', async ()=>{
    const store = useProjectsStore()
    store.projects = [{ id: 6, name: 'ToDelete', status: 'ACTIVE', created_at: new Date().toISOString(), description: '' }]

    vi.spyOn(api, 'deleteProject').mockResolvedValue({})
    await store.deleteProject(6)
    expect(store.projects.length).toBe(0)

    // revert on error
    store.projects = [{ id: 7, name: 'Keep', status: 'ACTIVE', created_at: new Date().toISOString(), description: '' }]
    vi.spyOn(api, 'deleteProject').mockRejectedValue({ error_code: 'project_read_only' })
    let caught: any = null
    try { await store.deleteProject(7) } catch(e) { caught = e }
    expect(caught).toBeTruthy()
    expect(store.projects.length).toBe(1)
  })

  it('fetches projects and sets loading state', async () => {
    const store = useProjectsStore()
    vi.spyOn(api, 'listProjects').mockResolvedValue({ data: [{ id: 10, name: 'X', status: 'ACTIVE', created_at: new Date().toISOString(), description: '' }] } as any)
    await store.fetchProjects()
    expect(store.projects.length).toBe(1)
  })

  it('throws when changing status of unknown project', async () => {
    const store = useProjectsStore()
    store.projects = []
    await expect(store.changeProjectStatus(999, 'ARCHIVED')).rejects.toBeTruthy()
  })

  it('throws when updating unknown project', async () => {
    const store = useProjectsStore()
    store.projects = []
    await expect(store.updateProject(999, { name: 'X' })).rejects.toBeTruthy()
  })

  it('currentProject and isCurrentProjectReadOnly getters work', ()=> {
    const store = useProjectsStore()
    store.projects = [{ id: 20, name: 'G', status: 'ARCHIVED', created_at: new Date().toISOString(), description: '' }]
    store.setCurrentProject(20)
    expect(store.currentProject).toBeTruthy()
    expect(store.isCurrentProjectReadOnly).toBe(true)
  })
})
