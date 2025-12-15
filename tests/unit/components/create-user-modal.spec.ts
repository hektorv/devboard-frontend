import { render, fireEvent, screen } from '@testing-library/vue'
import CreateUserModal from '@/components/CreateUserModal.vue'
import { server } from '@/mocks/server'
import { postCreateUserValidation } from '@/mocks/handlers'
import { setActivePinia, createPinia } from 'pinia'

describe('CreateUserModal', () => {
  beforeEach(()=> setActivePinia(createPinia()))

  it('shows validation error from server (422)', async () => {
    server.use(postCreateUserValidation)

    render(CreateUserModal, { props: { open: true } })

    const name = screen.getByLabelText(/display name/i)
    const email = screen.getByLabelText(/email/i)
    const btn = screen.getByRole('button', { name: /create/i })

    await fireEvent.update(name, 'gg')
    await fireEvent.update(email, '66@mm.com')
    await fireEvent.click(btn)

    // wait for the validation message to appear
    const err = await screen.findByText(/value is not a valid email/i)
    expect(err).toBeTruthy()
  })
})
