import { http } from './http'
import type { Task } from '@/domain/types'

export async function listTasks(projectId: number) {
  return http(`/api/projects/${projectId}/tasks`)
}

export async function createTask(projectId: number, payload: Partial<Task>) {
  return http(`/api/projects/${projectId}/tasks`, { method: 'POST', body: JSON.stringify(payload) })
}

export async function changeTaskStatus(projectId: number, taskId: number, status: string) {
  // Note: backend spec exposes task status at /api/tasks/{task_id}/status
  return http(`/api/tasks/${taskId}/status`, { method: 'PATCH', body: JSON.stringify({ status }) })
}

export async function updateTask(projectId: number, taskId: number, payload: Partial<Task>) {
  // Spec defines updating a task at PUT /api/tasks/{task_id}
  return http(`/api/tasks/${taskId}`, { method: 'PUT', body: JSON.stringify(payload) })
}

export async function deleteTask(projectId: number, taskId: number) {
  return http(`/api/tasks/${taskId}`, { method: 'DELETE' })
}
