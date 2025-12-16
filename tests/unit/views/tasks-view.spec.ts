import { render, screen, fireEvent } from '@testing-library/vue'
import { vi } from 'vitest'
import TasksView from '@/views/TasksView.vue'
import { setActivePinia, createPinia } from 'pinia'
import { useProjectsStore } from '@/stores/projects_store'

beforeEach(()=> setActivePinia(createPinia()))

test('New Task button disabled when no project selected and alerts', async ()=>{
  const store = useProjectsStore()
  store.projects = []

  window.alert = vi.fn()
  render(TasksView)

  const btn = screen.getByText('New Task')
  expect(btn.disabled).toBe(true)
  await fireEvent.click(btn)
  expect(window.alert).toHaveBeenCalledWith('Select a project first')
})

test('New Task button opens modal when project selected', async ()=>{
  const store = useProjectsStore()
  store.projects = [{ id: 21, name: 'P', status: 'ACTIVE', created_at: new Date().toISOString(), description: '' }]
  store.setCurrentProject(21)

  render(TasksView)
  const btn = screen.getByText('New Task')
  expect(btn.disabled).toBe(false)
  await fireEvent.click(btn)
  expect(await screen.findByText('Create task')).toBeTruthy()
})
