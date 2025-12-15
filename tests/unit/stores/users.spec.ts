import { describe, it, expect, beforeEach, vi } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useUsersStore } from '@/stores/users_store'
import * as api from '@/api/users_api'

describe('UsersStore', () => {
  beforeEach(()=> setActivePinia(createPinia()))

  it('creates user successfully and handles conflict by throwing', async ()=> {
    const store = useUsersStore()
    vi.spyOn(api, 'createUser').mockResolvedValue({ data: { id: 1, display_name: 'A', email: 'a@x', is_active: true } })

    const created = await store.createUser({ display_name: 'A', email: 'a@x' })
    expect(created).toBeTruthy()
    expect(store.users.length).toBe(1)

    vi.spyOn(api, 'createUser').mockRejectedValue({ error_code: 'user_exists' })
    let caught: any = null
    try { await store.createUser({ display_name: 'A', email: 'a@x' }) } catch(e) { caught = e }
    expect(caught).toBeTruthy()
  })

  it('deactivates user optimistically and reverts on error', async ()=> {
    const store = useUsersStore()
    store.users = [{ id: 2, name: 'B', email: 'b@x', is_active: true } as any]

    vi.spyOn(api, 'deactivateUser').mockResolvedValue({})
    await store.deactivateUser(2)
    expect(store.users[0].is_active).toBe(false)

    // revert on error
    store.users = [{ id: 3, name: 'C', email: 'c@x', is_active: true } as any]
    vi.spyOn(api, 'deactivateUser').mockRejectedValue({ error_code: 'user_inactive' })
    let caught: any = null
    try { await store.deactivateUser(3) } catch(e) { caught = e }
    expect(caught).toBeTruthy()
    expect(store.users[0].is_active).toBe(true)
  })
})