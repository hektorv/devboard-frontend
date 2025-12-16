import { render, screen, fireEvent, waitFor } from '@testing-library/vue'
import BoardView from '@/views/BoardView.vue'
import { setActivePinia, createPinia } from 'pinia'
import { useTasksStore } from '@/stores/tasks_store'
import { useProjectsStore } from '@/stores/projects_store'

beforeEach(()=> setActivePinia(createPinia()))

test('edit task flow from board updates task', async ()=>{
  const tasks = useTasksStore()
  const projects = useProjectsStore()
  const now = new Date().toISOString()
  projects.projects = [{ id: 9, name: 'P9', description: '', status: 'ACTIVE', created_at: now }]
  projects.setCurrentProject(9)
  tasks.tasksByProject[9] = [{ id: 99, title: 'Old', description: 'd', status: 'BACKLOG', priority: 'MEDIUM', assignee_user_id: null } as any]

  render(BoardView)

  const edit = await screen.findByLabelText('Edit task')
  await fireEvent.click(edit)
  await waitFor(()=> expect(screen.getByText('Edit task')).toBeTruthy())
  await fireEvent.update(screen.getByPlaceholderText('Task title'), 'Old Updated')
  await fireEvent.click(screen.getByText('Save'))

  await waitFor(()=> expect(tasks.tasksByProject[9][0].title).toBe('Old Updated'))
})
