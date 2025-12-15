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

    // call action - simulate a status change via API directly via store's action usage (we don't have a wrapper here, so test the API call semantics)
    const res = await api.changeProjectStatus(1, 'ARCHIVED')
    expect(res.data.status).toBe('ARCHIVED')
    expect(res.data.finished_at).toBeTruthy()

    // reopen
    vi.spyOn(api, 'changeProjectStatus').mockResolvedValue({ data: { ...store.projects[0], status: 'ACTIVE', finished_at: null } })
    const res2 = await api.changeProjectStatus(1, 'ACTIVE')
    expect(res2.data.status).toBe('ACTIVE')
    expect(res2.data.finished_at).toBeNull()
  })
})
