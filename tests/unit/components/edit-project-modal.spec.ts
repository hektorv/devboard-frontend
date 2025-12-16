import { render, screen, fireEvent, waitFor } from '@testing-library/vue'
import EditProjectModal from '@/components/EditProjectModal.vue'
import { setActivePinia, createPinia } from 'pinia'
import { useProjectsStore } from '@/stores/projects_store'
import { vi } from 'vitest'

beforeEach(()=> setActivePinia(createPinia()))

test('EditProjectModal saves and emits saved', async ()=>{
  const store = useProjectsStore()
  store.projects = [{ id: 11, name: 'Old', description: 'd' } as any]
  vi.spyOn(store, 'updateProject').mockResolvedValue({ id: 11, name: 'New', description: 'd' } as any)

  const { emitted } = render(EditProjectModal, { props: { open: true, project: store.projects[0] } })
  await fireEvent.update(screen.getByPlaceholderText('Project name'), 'New')
  await fireEvent.click(screen.getByText('Save'))

  await waitFor(()=> expect(store.updateProject).toHaveBeenCalled())
  expect(emitted()).toHaveProperty('saved')
})
