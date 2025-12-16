import { render, screen, fireEvent } from '@testing-library/vue'
import ProjectsView from '@/views/ProjectsView.vue'
import { setActivePinia, createPinia } from 'pinia'
import { useProjectsStore } from '@/stores/projects_store'

beforeEach(()=> setActivePinia(createPinia()))

test('header Edit Project button opens the edit modal', async ()=>{
  const store = useProjectsStore()
  store.projects = [{ id: 77, name: 'HeaderProject', description: 'x' } as any]
  store.setCurrentProject(77)

  render(ProjectsView)

  const editBtn = screen.getByText('Edit Project')
  await fireEvent.click(editBtn)

  expect(await screen.findByText('Edit project')).toBeTruthy()
})
