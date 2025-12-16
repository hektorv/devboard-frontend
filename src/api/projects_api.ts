import { http } from './http'
import type { Project } from '@/domain/types'

export async function listProjects(): Promise<{ data: Project[] }> {
  return http('/api/projects')
}

export async function createProject(payload: { name: string; description?: string }) {
  return http('/api/projects', { method: 'POST', body: JSON.stringify(payload) })
}

export async function changeProjectStatus(projectId: number, status: string) {
  return http(`/api/projects/${projectId}/status`, { method: 'PATCH', body: JSON.stringify({ status }) })
}

export async function updateProject(projectId: number, payload: Partial<Project>) {
  // Use PUT to align with OpenAPI `PUT /api/projects/{project_id}`
  return http(`/api/projects/${projectId}`, { method: 'PUT', body: JSON.stringify(payload) })
}

export async function deleteProject(projectId: number) {
  return http(`/api/projects/${projectId}`, { method: 'DELETE' })
}
