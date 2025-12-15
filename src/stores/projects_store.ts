import { defineStore } from 'pinia'
import type { Project } from '@/domain/types'
import * as api from '@/api/projects_api'

export const useProjectsStore = defineStore('projects', {
  state: () => ({ projects: [] as Project[], currentProjectId: null as number | null, loading: false, error: null as any }),
  getters: {
    currentProject: (state) => state.projects.find(p => p.id === state.currentProjectId) ?? null,
    isCurrentProjectReadOnly: (state) => {
      const p = state.projects.find(p => p.id === state.currentProjectId)
      return p ? p.status !== 'ACTIVE' : false
    }
  },
  actions: {
    async fetchProjects() {
      this.loading = true
      try {
        const res = await api.listProjects()
        this.projects = res.data
      } finally { this.loading = false }
    },
    setCurrentProject(id: number) { this.currentProjectId = id }
  }
})
