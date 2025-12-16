import { http } from './http'
import type { User } from '@/domain/types'

export async function listUsers() {
  return http('/api/users')
}

export async function createUser(payload: Partial<User>) {
  return http('/api/users', { method: 'POST', body: JSON.stringify(payload) })
}

export async function updateUser(userId: number, payload: Partial<User>) {
  return http(`/api/users/${userId}`, { method: 'PUT', body: JSON.stringify(payload) })
}

export async function deactivateUser(userId: number) {
  return http(`/api/users/${userId}`, { method: 'DELETE' })
}
