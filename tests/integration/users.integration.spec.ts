import { describe, it, expect, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { server } from '@/mocks/server'
import { postCreateUserOk, postCreateUserConflict, deleteUserOk, deleteUserConflict } from '@/mocks/handlers'
import { useUsersStore } from '@/stores/users_store'

describe('Users integration (MSW)', () => {
  beforeEach(()=> setActivePinia(createPinia()))

  it('creates user successfully when API returns 201', async ()=>{
    server.use(postCreateUserOk)
    const store = useUsersStore()
    store.users = []
    const created = await store.createUser({ display_name: 'X', email: 'x@x' })
    expect(created).toBeTruthy()
    expect(store.users.length).toBe(1)
  })

  it('throws on conflict when API returns 409', async ()=>{
    server.use(postCreateUserConflict)
    const store = useUsersStore()
    let caught: any = null
    try { await store.createUser({ display_name: 'X', email: 'x@x' }) } catch(e) { caught = e }
    expect(caught).toBeTruthy()
    expect(store.users.length).toBe(0)
  })

  it('deactivates user successfully when API returns 204', async ()=>{
    server.use(deleteUserOk)
    const store = useUsersStore()
    store.users = [{ id: 7, name: 'Z', email: 'z@x', is_active: true }]
    await store.deactivateUser(7)
    expect(store.users[0].is_active).toBe(false)
  })

  it('reverts deactivate when API returns 409', async ()=>{
    server.use(deleteUserConflict)
    const store = useUsersStore()
    store.users = [{ id: 8, name: 'W', email: 'w@x', is_active: true }]
    let caught: any = null
    try { await store.deactivateUser(8) } catch(e) { caught = e }
    expect(caught).toBeTruthy()
    expect(store.users[0].is_active).toBe(true)
  })
})