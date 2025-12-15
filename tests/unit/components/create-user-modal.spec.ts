import { render, fireEvent, screen } from '@testing-library/vue'
import CreateUserModal from '@/components/CreateUserModal.vue'
import { server } from '@/mocks/server'
import { postCreateUserValidation } from '@/mocks/handlers'
import { setActivePinia, createPinia } from 'pinia'
import { rest } from 'msw'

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

  it('shows conflict error when backend returns detail.error_code (409)', async () => {
    server.use(
      rest.post('http://localhost/api/users', (req, res, ctx) => {
        return res(ctx.status(409), ctx.json({ detail: { error_code: 'CONFLICT_USER_EMAIL', message: 'User with that email already exists' } }))
      })
    )

    render(CreateUserModal, { props: { open: true } })

    const name = screen.getByLabelText(/display name/i)
    const email = screen.getByLabelText(/email/i)
    const btn = screen.getByRole('button', { name: /create/i })

    await fireEvent.update(name, 'New User')
    await fireEvent.update(email, 'conflict@example.com')
    await fireEvent.click(btn)

    const err = await screen.findByText(/user with that email already exists/i)
    expect(err).toBeTruthy()
  })
})
