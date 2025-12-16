import { defineStore } from 'pinia'
import type { Task } from '@/domain/types'
import * as api from '@/api/tasks_api'
import { useProjectsStore } from '@/stores/projects_store'

export const useTasksStore = defineStore('tasks', {
  state: () => ({ tasksByProject: {} as Record<number, Task[]>, loadingByProject: {} as Record<number, boolean>, errorByProject: {} as Record<number, any> }),
  getters: {
    tasksForProject: (state) => (projectId: number) => state.tasksByProject[projectId] ?? []
  },
  actions: {
    async fetchTasks(projectId: number) {
      this.loadingByProject[projectId] = true
      try {
        const res = await api.listTasks(projectId)
        this.tasksByProject[projectId] = res.data
      } finally { this.loadingByProject[projectId] = false }
    },
    async changeTaskStatus(projectId: number, taskId: number, status: string) {
      // optimistic update (simple)
      const tasks = this.tasksByProject[projectId] ?? []
      const idx = tasks.findIndex(t => t.id === taskId)
      if (idx === -1) throw new Error('not found')
      const old = { ...tasks[idx] }
      tasks[idx] = { ...tasks[idx], status }
      try {
        const res = await api.changeTaskStatus(projectId, taskId, status)
        tasks[idx] = res.data
      } catch (e) {
        tasks[idx] = old
        throw e
      }
    },
    async createTask(projectId: number, payload: Partial<Task>) {
      // Guard: don't attempt to create tasks on read-only projects (client-side safety)
      const projects = useProjectsStore()
      const project = projects.projects.find(p => p.id === projectId)
      if (project && project.status !== 'ACTIVE') {
        const err = { error_code: 'project_read_only', message: 'Project is read-only (ARCHIVED or ON_HOLD)' }
        this.errorByProject[projectId] = err
        throw err
      }

      this.loadingByProject[projectId] = true
      try {
        const res = await api.createTask(projectId, payload)
        const item = res.data
        this.tasksByProject[projectId] = [...(this.tasksByProject[projectId] ?? []), item]
        return item
      } finally { this.loadingByProject[projectId] = false }
    }
    ,
    async updateTask(projectId: number, taskId: number, payload: Partial<Task>) {
      payload.priority = payload.priority || 'MEDIUM'; // Asignar valor predeterminado si no está presente
      const tasks = this.tasksByProject[projectId] ?? []
      const idx = tasks.findIndex(t => t.id === taskId)
      if (idx === -1) throw new Error('not found')
      const old = { ...tasks[idx] }
      tasks[idx] = { ...tasks[idx], ...payload }
      try {
        const res = await api.updateTask(projectId, taskId, payload)
        tasks[idx] = res.data
        return res
      } catch (e) {
        tasks[idx] = old
        throw e
      }
    },
    async deleteTask(projectId: number, taskId: number) {
      const tasks = this.tasksByProject[projectId] ?? []
      const idx = tasks.findIndex(t => t.id === taskId)
      if (idx === -1) throw new Error('not found')
      const old = tasks[idx]
      // optimistic remove
      this.tasksByProject[projectId] = tasks.filter(t => t.id !== taskId)
      try {
        const res = await api.deleteTask(projectId, taskId)
        return res
      } catch (e) {
        // revert
        this.tasksByProject[projectId] = [...(this.tasksByProject[projectId] ?? []), old]
        throw e
      }
    }
  }
})
