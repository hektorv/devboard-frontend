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
    ,
    async changeProjectStatus(projectId: number, status: string) {
      const idx = this.projects.findIndex(p => p.id === projectId)
      if (idx === -1) throw new Error('not found')
      const old = { ...this.projects[idx] }
      // optimistic local update
      this.projects[idx] = { ...this.projects[idx], status }
      try {
        const res = await api.changeProjectStatus(projectId, status)
        this.projects[idx] = res.data
        return res
      } catch (e) {
        // revert
        this.projects[idx] = old
        throw e
      }
    }
    ,
    async updateProject(projectId: number, payload: Partial<Project>) {
      const idx = this.projects.findIndex(p => p.id === projectId)
      if (idx === -1) throw new Error('not found')
      const old = { ...this.projects[idx] }
      this.projects[idx] = { ...this.projects[idx], ...payload }
      try {
        const res = await api.updateProject(projectId, payload)
        this.projects[idx] = res.data
        return res
      } catch (e) {
        this.projects[idx] = old
        throw e
      }
    }
    ,
    async createProject(payload: { name: string; description?: string }) {
      this.loading = true
      try {
        const res = await api.createProject(payload)
        const item = res.data
        this.projects = [...this.projects, item]
        return item
      } catch (e) {
        this.error = e
        throw e
      } finally { this.loading = false }
    }
    ,
    async deleteProject(projectId: number) {
      const idx = this.projects.findIndex(p => p.id === projectId)
      if (idx === -1) throw new Error('not found')
      const old = [...this.projects]
      // optimistic remove
      this.projects = this.projects.filter(p => p.id !== projectId)
      try {
        const res = await api.deleteProject(projectId)
        return res
      } catch (e) {
        // revert
        this.projects = old
        this.error = e
        throw e
      }
    }
  }
})
