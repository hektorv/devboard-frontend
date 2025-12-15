import { render, screen, fireEvent } from '@testing-library/vue'
import { createTestingPinia } from '@pinia/testing'
import ProjectSelector from '@/components/ProjectSelector.vue'

const projects = [ { id: 1, name: 'Alpha' }, { id: 2, name: 'Beta' } ]

describe('ProjectSelector', () => {
  it('renders projects and allows selecting', async () => {
    const { getByText } = render(ProjectSelector, {
      global: {
        plugins: [createTestingPinia({ initialState: { projects: { projects } } })]
      }
    })

    getByText('Alpha')
    getByText('Beta')

    await fireEvent.click(getByText('Beta'))
    // selection triggers store action; since we used createTestingPinia the action is a spy
  })
})
