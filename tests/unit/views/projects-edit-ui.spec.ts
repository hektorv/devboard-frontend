import { render, screen, fireEvent } from '@testing-library/vue'
import ProjectsView from '@/views/ProjectsView.vue'
import { setActivePinia, createPinia } from 'pinia'
import { useProjectsStore } from '@/stores/projects_store'
import { vi } from 'vitest'

beforeEach(()=> setActivePinia(createPinia()))

test('clicking edit icon opens edit modal for a project', async ()=>{
  const store = useProjectsStore()
  store.projects = [{ id: 42, name: 'MyProject', description: 'x' } as any]
  store.setCurrentProject(42)

  render(ProjectsView)

  // edit icon should be present
  const editBtn = await screen.findByLabelText('Edit project')
  expect(editBtn).toBeTruthy()

  await fireEvent.click(editBtn)

  // modal opens
  expect(await screen.findByText('Edit project')).toBeTruthy()
})
