import { http } from './http'
import type { Task } from '@/domain/types'

export async function listTasks(projectId: number) {
  return http(`/api/projects/${projectId}/tasks`)
}

export async function createTask(projectId: number, payload: Partial<Task>) {
  return http(`/api/projects/${projectId}/tasks`, { method: 'POST', body: JSON.stringify(payload) })
}

export async function changeTaskStatus(projectId: number, taskId: number, status: string) {
  return http(`/api/projects/${projectId}/tasks/${taskId}/status`, { method: 'PATCH', body: JSON.stringify({ status }) })
}
