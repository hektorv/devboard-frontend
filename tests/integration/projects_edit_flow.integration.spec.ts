import { render, screen, fireEvent, waitFor } from '@testing-library/vue'
import ProjectsView from '@/views/ProjectsView.vue'
import { setActivePinia, createPinia } from 'pinia'
import { useProjectsStore } from '@/stores/projects_store'

beforeEach(()=> setActivePinia(createPinia()))

test('edit flow updates the project via API and reflects in UI', async ()=>{
  const store = useProjectsStore()
  const now = new Date().toISOString()
  store.projects = [{ id: 201, name: 'Orig', description: 'd', status: 'ACTIVE', created_at: now } as any]
  store.setCurrentProject(201)

  render(ProjectsView)

  const editBtn = await screen.findByLabelText('Edit project')
  await fireEvent.click(editBtn)

  const input = await screen.findByPlaceholderText('Project name')
  await fireEvent.update(input, 'Orig Updated')
  await fireEvent.click(screen.getByText('Save'))

  await waitFor(()=> expect(screen.getByRole('heading', { level: 2, name: 'Orig Updated' })).toBeTruthy())
  // Ensure store updated
  expect(store.projects[0].name).toBe('Orig Updated')
})
