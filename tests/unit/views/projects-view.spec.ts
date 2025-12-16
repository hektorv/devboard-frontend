import { render, screen, fireEvent, waitFor } from '@testing-library/vue'
import ProjectsView from '@/views/ProjectsView.vue'
import { setActivePinia, createPinia } from 'pinia'
import { useProjectsStore } from '@/stores/projects_store'
import { vi } from 'vitest'

beforeEach(()=> setActivePinia(createPinia()))

test('New Project button opens modal and creates project', async ()=>{
  const store = useProjectsStore()
  store.projects = []

  vi.spyOn(store, 'createProject').mockResolvedValue({ id: 123, name: 'Created' } as any)

  render(ProjectsView)

  // open modal
  const btn = screen.getByText('New Project')
  await fireEvent.click(btn)
  expect(screen.getByText('Create project')).toBeTruthy()

  // fill and create
  await fireEvent.update(screen.getByPlaceholderText('Project name'), 'Created')
  await fireEvent.click(screen.getByText('Create'))

  await waitFor(()=> expect(store.createProject).toHaveBeenCalled())
  // after created, ProjectsView should set current project
  await waitFor(()=> expect(store.currentProjectId).toBe(123))
})
