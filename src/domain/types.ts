export type ProjectStatus = 'ACTIVE' | 'ON_HOLD' | 'ARCHIVED'
export type TaskStatus = 'BACKLOG' | 'IN_PROGRESS' | 'DONE'
export type TaskPriority = 'LOW' | 'MEDIUM' | 'HIGH'

export interface Project {
  id: number
  name: string
  description?: string | null
  status: ProjectStatus
  created_at: string
  finished_at?: string | null
  // backend may add "version" later
}

export interface Task {
  id: number
  project_id: number
  title: string
  description?: string | null
  status: TaskStatus
  priority: TaskPriority
  assignee_user_id?: number | null
  created_at: string
  finished_at?: string | null
}

export interface User {
  id: number
  display_name: string
  email?: string | null
  is_active: boolean
  created_at: string
}
