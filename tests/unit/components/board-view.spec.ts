import { render, screen } from '@testing-library/vue'
import { createTestingPinia } from '@pinia/testing'
import BoardView from '@/views/BoardView.vue'

const tasks = [
  { id: 1, project_id: 1, title: 'T1', status: 'BACKLOG', priority: 'MEDIUM', created_at: new Date().toISOString() },
  { id: 2, project_id: 1, title: 'T2', status: 'IN_PROGRESS', priority: 'LOW', created_at: new Date().toISOString() },
  { id: 3, project_id: 1, title: 'T3', status: 'DONE', priority: 'LOW', created_at: new Date().toISOString() }
]

describe('BoardView', () => {
  it('renders tasks into columns', async () => {
    render(BoardView, {
      global: {
        plugins: [createTestingPinia({ initialState: { tasks: { tasksByProject: { 1: tasks } }, projects: { currentProjectId: 1 } } })]
      }
    })

    // tasks titles should be visible
    screen.getByText('T1')
    screen.getByText('T2')
    screen.getByText('T3')
  })
})
