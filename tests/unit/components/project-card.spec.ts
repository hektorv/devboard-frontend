import { render, fireEvent, screen } from '@testing-library/vue'
import ProjectCard from '@/components/ProjectCard.vue'

const sample = { id: 1, name: 'P1', description: 'Desc', status: 'ACTIVE', created_at: '2025-12-15T00:00:00' }

test('renders project card and emits events', async () => {
  const { emitted } = render(ProjectCard, { props: { project: sample } })

  expect(screen.getByText('P1')).toBeTruthy()
  expect(screen.getByText('ACTIVE')).toBeTruthy()

  await fireEvent.click(screen.getByText('Open'))
  expect(emitted()).toHaveProperty('select')

  await fireEvent.click(screen.getByText('Edit'))
  expect(emitted()).toHaveProperty('edit')
})
