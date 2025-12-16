import { defineStore } from 'pinia'
import type { User } from '@/domain/types'
import * as api from '@/api/users_api'

export const useUsersStore = defineStore('users', {
  state: () => ({ users: [] as User[], loading: false, error: null as any }),
  getters: {
    activeUsers: (state) => state.users.filter(u => u.is_active)
  },
  actions: {
    async fetchUsers() {
      this.loading = true
      try {
        const res = await api.listUsers()
        this.users = res.data
      } finally { this.loading = false }
    }
    ,
    async createUser(payload: Partial<User>) {
      this.loading = true
      try {
        const res = await api.createUser(payload)
        const item = res.data
        this.users = [...this.users, item]
        return item
      } catch (e) {
        this.error = e
        throw e
      } finally { this.loading = false }
    },
    async updateUser(userId: number, payload: Partial<User>) {
      const idx = this.users.findIndex(u => u.id === userId)
      if (idx === -1) throw new Error('not found')
      const old = { ...this.users[idx] }
      this.users[idx] = { ...this.users[idx], ...payload }
      try {
        const res = await api.updateUser(userId, payload)
        this.users[idx] = res.data
        return res.data
      } catch (e) {
        this.users[idx] = old
        this.error = e
        throw e
      }
    },
    async deactivateUser(userId: number) {
      // optimistic toggle
      const idx = this.users.findIndex(u => u.id === userId)
      if (idx === -1) throw new Error('not found')
      const old = { ...this.users[idx] }
      this.users[idx] = { ...this.users[idx], is_active: false }
      try {
        const res = await api.deactivateUser(userId)
        return res
      } catch (e) {
        this.users[idx] = old
        this.error = e
        throw e
      }
    }
  }
})
