import { describe, it, expect, beforeEach, vi } from 'vitest'
import * as api from '@/api/projects_api'
import * as httpMod from '@/api/http'

describe('projects_api', () => {
  beforeEach(()=> { vi.restoreAllMocks() })

  it('listProjects calls http and returns data', async () => {
    vi.spyOn(httpMod, 'http').mockResolvedValue({ data: [{ id: 1, name: 'P' }] } as any)
    const res = await api.listProjects()
    expect(res.data[0].id).toBe(1)
  })

  it('createProject calls http with POST and payload', async () => {
    const spy = vi.spyOn(httpMod, 'http').mockResolvedValue({ data: { id: 2, name: 'X' } } as any)
    const payload = { name: 'X', description: 'desc' }
    const res = await api.createProject(payload)
    expect(spy).toHaveBeenCalledWith('/api/projects', { method: 'POST', body: JSON.stringify(payload) })
    expect(res.data.id).toBe(2)
  })

  it('changeProjectStatus patches the status', async () => {
    const spy = vi.spyOn(httpMod, 'http').mockResolvedValue({ data: { id: 3, status: 'ARCHIVED' } } as any)
    await api.changeProjectStatus(3, 'ARCHIVED')
    expect(spy).toHaveBeenCalledWith('/api/projects/3/status', { method: 'PATCH', body: JSON.stringify({ status: 'ARCHIVED' }) })
  })

  it('updateProject uses PUT', async () => {
    const spy = vi.spyOn(httpMod, 'http').mockResolvedValue({ data: { id: 4, name: 'New' } } as any)
    await api.updateProject(4, { name: 'New' })
    expect(spy).toHaveBeenCalledWith('/api/projects/4', { method: 'PUT', body: JSON.stringify({ name: 'New' }) })
  })
})
