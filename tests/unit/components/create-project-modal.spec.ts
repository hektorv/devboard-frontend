import { render, screen, fireEvent, waitFor } from '@testing-library/vue'
import CreateProjectModal from '@/components/CreateProjectModal.vue'
import { setActivePinia, createPinia } from 'pinia'
import { useProjectsStore } from '@/stores/projects_store'
import * as api from '@/api/projects_api'
import { vi } from 'vitest'

beforeEach(()=> setActivePinia(createPinia()))

test('create modal calls store and emits created', async ()=>{
  const store = useProjectsStore()
  vi.spyOn(store, 'createProject').mockResolvedValue({ id: 99, name: 'New', description: '' } as any)

  const { emitted } = render(CreateProjectModal, { props: { open: true } })
  await fireEvent.update(screen.getByPlaceholderText('Project name'), 'New')
  await fireEvent.click(screen.getByText('Create'))

  // ensure createProject was called and event emitted
  await waitFor(() => expect(store.createProject).toHaveBeenCalled())
  expect(emitted()).toHaveProperty('created')
})
