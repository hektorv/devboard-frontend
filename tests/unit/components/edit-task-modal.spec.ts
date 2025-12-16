import { render, screen, fireEvent, waitFor } from '@testing-library/vue'
import EditTaskModal from '@/components/EditTaskModal.vue'
import { setActivePinia, createPinia } from 'pinia'
import { useTasksStore } from '@/stores/tasks_store'
import { useUsersStore } from '@/stores/users_store'
import { vi } from 'vitest'

beforeEach(()=> setActivePinia(createPinia()))

test('EditTaskModal saves and emits saved', async ()=>{
  const tasks = useTasksStore()
  const users = useUsersStore()
  users.users = [{ id: 7, display_name: 'U7', email: 'u7@x', is_active: true } as any]
  vi.spyOn(users, 'fetchUsers').mockResolvedValue([])
  vi.spyOn(tasks, 'updateTask').mockResolvedValue({ id: 99, title: 'New' } as any)

  const { emitted } = render(EditTaskModal, { props: { open: true, projectId: 10, task: { id: 99, title: 'Old', description: 'd', assignee_user_id: null, status: 'BACKLOG' } } })
  await fireEvent.update(screen.getByPlaceholderText('Task title'), 'New')
  await fireEvent.update(screen.getByLabelText('Assignee'), '7')
  await fireEvent.click(screen.getByText('Save'))

  await waitFor(()=> expect(tasks.updateTask).toHaveBeenCalled())
  expect(emitted()).toHaveProperty('saved')
  // ensure modal requested close on success
  expect(emitted()).toHaveProperty('close')
})

test('EditTaskModal shows error and keeps open on failure', async ()=>{
  const tasks = useTasksStore()
  const users = useUsersStore()
  users.users = [{ id: 7, display_name: 'U7', email: 'u7@x', is_active: true } as any]
  vi.spyOn(users, 'fetchUsers').mockResolvedValue([])
  vi.spyOn(tasks, 'updateTask').mockRejectedValue({ error_code: 'project_read_only', message: 'Project read-only' })

  const { emitted } = render(EditTaskModal, { props: { open: true, projectId: 10, task: { id: 99, title: 'Old', description: 'd', assignee_user_id: null, status: 'BACKLOG' } } })
  await fireEvent.update(screen.getByPlaceholderText('Task title'), 'New')
  await fireEvent.update(screen.getByLabelText('Assignee'), '7')
  await fireEvent.click(screen.getByText('Save'))

  await waitFor(()=> expect(tasks.updateTask).toHaveBeenCalled())
  expect(emitted()).not.toHaveProperty('close')
  expect(await screen.findByText('Project read-only')).toBeTruthy()
})

test('EditTaskModal parses validation array (422) and shows message', async ()=>{
  const tasks = useTasksStore()
  const users = useUsersStore()
  users.users = [{ id: 7, display_name: 'U7', email: 'u7@x', is_active: true } as any]
  vi.spyOn(users, 'fetchUsers').mockResolvedValue([])
  // simulate FastAPI validation error array
  vi.spyOn(tasks, 'updateTask').mockRejectedValue([{ loc: ['body','title'], msg: 'ensure this field has at most 255 characters', type: 'value_error' }])

  render(EditTaskModal, { props: { open: true, projectId: 10, task: { id: 99, title: 'Old', description: 'd', assignee_user_id: null, status: 'BACKLOG' } } })
  await fireEvent.update(screen.getByPlaceholderText('Task title'), 'A')
  await fireEvent.click(screen.getByText('Save'))

  const matches = await screen.findAllByText('ensure this field has at most 255 characters')
  expect(matches.length).toBeGreaterThanOrEqual(1)
  const fieldErr = document.querySelector('.field-error')
  expect(fieldErr?.textContent).toContain('ensure this field has at most 255 characters')
  // ensure top-level generic error is not shown for field validations
  const topErr = document.querySelector('.error')
  expect(topErr?.textContent).not.toContain('ensure this field has at most 255 characters')
})

test('EditTaskModal shows field error for client-side validation (empty title)', async ()=>{
  const users = useUsersStore()
  users.users = [{ id: 7, display_name: 'U7', email: 'u7@x', is_active: true } as any]
  vi.spyOn(users, 'fetchUsers').mockResolvedValue([])

  render(EditTaskModal, { props: { open: true, projectId: 10, task: { id: 99, title: 'Old', description: 'd', assignee_user_id: null, status: 'BACKLOG' } } })
  await fireEvent.update(screen.getByPlaceholderText('Task title'), '')
  await fireEvent.click(screen.getByText('Save'))

  const fieldErr = await screen.findByText('Title is required')
  expect(fieldErr).toBeTruthy()
})
