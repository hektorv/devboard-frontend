import { describe, it, expect, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { server } from '@/mocks/server'
import { patchProjectOk, patchProjectConflict } from '@/mocks/handlers'
import { useProjectsStore } from '@/stores/projects_store'

describe('Project edit (MSW) integration', () => {
  beforeEach(() => setActivePinia(createPinia()))

  it('updates project successfully when API returns 200', async () => {
    server.use(patchProjectOk)

    const store = useProjectsStore()
    store.projects = [{ id: 7, name: 'OldName', description: 'x', status: 'ACTIVE', created_at: new Date().toISOString() }]

    const res = await store.updateProject(7, { name: 'NewName' })
    expect(res).toBeTruthy()
    expect(store.projects[0].name).toBe('NewName')
  })

  it('reverts project edit when API returns 409', async () => {
    server.use(patchProjectConflict)

    const store = useProjectsStore()
    store.projects = [{ id: 8, name: 'KeepName', description: 'x', status: 'ARCHIVED', created_at: new Date().toISOString() }]

    let caught: any = null
    try {
      await store.updateProject(8, { name: 'Should not change' })
    } catch (e) {
      caught = e
    }

    expect(caught).toBeTruthy()
    expect(store.projects[0].name).toBe('KeepName')
  })
})
