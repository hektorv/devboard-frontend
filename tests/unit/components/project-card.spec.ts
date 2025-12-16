import { render, fireEvent, screen } from '@testing-library/vue'
import ProjectCard from '@/components/ProjectCard.vue'

const sample = { id: 1, name: 'P1', description: 'Desc', status: 'ACTIVE', created_at: '2025-12-15T00:00:00' }

test('renders project card and emits events', async () => {
  const { emitted } = render(ProjectCard, { props: { project: sample } })

  expect(screen.getByText('P1')).toBeTruthy()
  expect(screen.getByText('ACTIVE')).toBeTruthy()

  // clicking the title/card selects the project
  await fireEvent.click(screen.getByText('P1'))
  expect(emitted()).toHaveProperty('select')

  // edit button emits edit
  const edit = screen.getByLabelText('Edit project')
  await fireEvent.click(edit)
  expect(emitted()).toHaveProperty('edit')
  // delete button emits delete
  const del = screen.getByLabelText('Delete project')
  await fireEvent.click(del)
  expect(emitted()).toHaveProperty('delete')
})
