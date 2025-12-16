import { render, screen, fireEvent } from '@testing-library/vue'
import TaskCard from '@/components/TaskCard.vue'
import { setActivePinia, createPinia } from 'pinia'

beforeEach(()=> setActivePinia(createPinia()))

const sample = { id: 1, title: 'T1', priority: 'MEDIUM', assignee_user_id: null }

test('task card renders and emits edit/delete', async ()=>{
  const { emitted } = render(TaskCard, { props: { task: sample } })
  expect(screen.getByText('T1')).toBeTruthy()
  const edit = screen.getByLabelText('Edit task')
  await fireEvent.click(edit)
  expect(emitted()).toHaveProperty('edit')
  const del = screen.getByLabelText('Delete task')
  await fireEvent.click(del)
  expect(emitted()).toHaveProperty('delete')
})
