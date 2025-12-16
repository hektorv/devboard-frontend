import { render, screen, fireEvent, waitFor } from '@testing-library/vue'
import CreateTaskModal from '@/components/CreateTaskModal.vue'
import { setActivePinia, createPinia } from 'pinia'
import { useTasksStore } from '@/stores/tasks_store'
import { useUsersStore } from '@/stores/users_store'
import { vi } from 'vitest'

beforeEach(()=> setActivePinia(createPinia()))

test('CreateTaskModal creates a task and emits created', async ()=>{
  const tasks = useTasksStore()
  vi.spyOn(tasks, 'createTask').mockResolvedValue({ id: 500, title: 'T1', project_id: 10 } as any)

  const users = useUsersStore()
  users.users = [{ id: 2, display_name: 'A', email: 'a@x', is_active: true } as any]
  vi.spyOn(users, 'fetchUsers').mockResolvedValue([])

  const { emitted } = render(CreateTaskModal, { props: { open: true, projectId: 10 } })
  await fireEvent.update(screen.getByPlaceholderText('Task title'), 'T1')
  // pick assignee
  await fireEvent.update(screen.getByRole('combobox'), '2')
  await fireEvent.click(screen.getByText('Create'))

  await waitFor(()=> expect(tasks.createTask).toHaveBeenCalled())
  expect((tasks.createTask as any).mock.calls[0][1].assignee_user_id).toBe(2)
  expect(emitted()).toHaveProperty('created')
})

test('CreateTaskModal shows error when no project', async ()=>{
  const tasks = useTasksStore()
  vi.spyOn(tasks, 'createTask').mockResolvedValue({ id: 501, title: 'T2', project_id: 0 } as any)

  const { emitted } = render(CreateTaskModal, { props: { open: true } })
  await fireEvent.update(screen.getByPlaceholderText('Task title'), 'T2')
  await fireEvent.click(screen.getByText('Create'))

  expect(tasks.createTask).not.toHaveBeenCalled()
  expect(await screen.findByText('Select a project first')).toBeTruthy()
})

test('CreateTaskModal validates assignee active and title length', async ()=>{
  const tasks = useTasksStore()
  const users = useUsersStore()
  users.users = [{ id: 3, display_name: 'B', email: 'b@x', is_active: false } as any]
  vi.spyOn(tasks, 'createTask').mockResolvedValue({ id: 502, title: 'T3', project_id: 1 } as any)

  const { emitted } = render(CreateTaskModal, { props: { open: true, projectId: 1 } })
  // too long title
  const long = 'x'.repeat(300)
  await fireEvent.update(screen.getByPlaceholderText('Task title'), long)
  await fireEvent.click(screen.getByText('Create'))
  expect(await screen.findByText('Title must be at most 255 characters')).toBeTruthy()

  // inactive assignee
  await fireEvent.update(screen.getByPlaceholderText('Task title'), 'Short')
  await fireEvent.update(screen.getByRole('combobox'), '3')
  await fireEvent.click(screen.getByText('Create'))
  expect(await screen.findByText('Selected user is inactive')).toBeTruthy()
  expect(tasks.createTask).not.toHaveBeenCalled()
})

test('CreateTaskModal parses validation array (422) and shows field error', async ()=>{
  const tasks = useTasksStore()
  const users = useUsersStore()
  users.users = [{ id: 8, display_name: 'U8', email: 'u8@x', is_active: true } as any]
  vi.spyOn(users, 'fetchUsers').mockResolvedValue([])
  // simulate FastAPI validation error array
  vi.spyOn(tasks, 'createTask').mockRejectedValue([{ loc: ['body','title'], msg: 'ensure this field has at most 255 characters', type: 'value_error' }])

  render(CreateTaskModal, { props: { open: true, projectId: 2 } })
  await fireEvent.update(screen.getByPlaceholderText('Task title'), 'A')
  await fireEvent.click(screen.getByText('Create'))

  const matches = await screen.findAllByText('ensure this field has at most 255 characters')
  expect(matches.length).toBeGreaterThanOrEqual(1)
  // the field-specific message should be present in .field-error
  const fieldErr = document.querySelector('.field-error')
  expect(fieldErr?.textContent).toContain('ensure this field has at most 255 characters')
})
