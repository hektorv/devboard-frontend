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
  }
})
