import { rest } from 'msw'

// Use a configurable base origin so tests/CI can override where the API
// lives (e.g. TEST_API_BASE=http://127.0.0.1:3000). Prefer a runtime global
// override when available, then process.env, otherwise default to http://localhost.
const BASE = ((globalThis as any).TEST_API_BASE ?? process.env.TEST_API_BASE ?? 'http://localhost').replace(/\/$/, '')

// Use an absolute URL to ensure Node fetch requests to the matching origin are
// intercepted by MSW in tests.
export const postCreateTaskConflict = rest.post(`${BASE}/api/projects/:projectId/tasks`, (req, res, ctx) => {
  return res(
    ctx.status(409),
    ctx.json({ error_code: 'project_read_only', message: 'Project is read-only (ARCHIVED or ON_HOLD)', details: {} })
  )
})

export const postCreateUserOk = rest.post(`${BASE}/api/users`, (req, res, ctx) => {
  const body = req.body as any
  const created = { id: Math.floor(Math.random()*10000)+1, name: body.name, email: body.email, is_active: true }
  return res(ctx.status(201), ctx.json({ data: created }))
})

export const postCreateProjectOk = rest.post(`${BASE}/api/projects`, (req, res, ctx) => {
  const body = req.body as any
  const created = { id: Math.floor(Math.random()*10000)+1, name: body.name, description: body.description ?? '', status: 'ACTIVE', created_at: new Date().toISOString(), finished_at: null }
  return res(ctx.status(201), ctx.json({ data: created }))
})

export const getListProjects = rest.get(`${BASE}/api/projects`, (req, res, ctx) => {
  const items = []
  return res(ctx.status(200), ctx.json({ data: items }))
})

export const getListProjectTasks = rest.get(`${BASE}/api/projects/:projectId/tasks`, (req, res, ctx) => {
  const projectId = parseInt(req.params.projectId as string, 10)
  // default empty list
  return res(ctx.status(200), ctx.json({ data: [] }))
})

export const getListUsers = rest.get(`${BASE}/api/users`, (req, res, ctx) => {
  return res(ctx.status(200), ctx.json({ data: [] }))
})

export const postCreateUserConflict = rest.post(`${BASE}/api/users`, (req, res, ctx) => {
  return res(ctx.status(409), ctx.json({ error_code: 'user_exists', message: 'User already exists', details: {} }))
})

export const postCreateUserValidation = rest.post(`${BASE}/api/users`, (req, res, ctx) => {
  return res(ctx.status(422), ctx.json({ detail: [{ loc: ['body', 'email'], msg: 'value is not a valid email', type: 'value_error.email' }] }))
})

export const deleteUserOk = rest.delete(`${BASE}/api/users/:userId`, (req, res, ctx) => {
  return res(ctx.status(204))
})

export const deleteUserConflict = rest.delete(`${BASE}/api/users/:userId`, (req, res, ctx) => {
  return res(ctx.status(409), ctx.json({ error_code: 'user_inactive', message: 'User cannot be deactivated', details: {} }))
})

export const postCreateTaskOk = rest.post(`${BASE}/api/projects/:projectId/tasks`, (req, res, ctx) => {
  const projectId = parseInt(req.params.projectId as string, 10)
  const body = req.body as any
  const created = {
    id: Math.floor(Math.random() * 10000) + 100,
    project_id: projectId,
    title: body.title || 'Untitled',
    status: body.status || 'BACKLOG',
    priority: body.priority || 'MEDIUM',
    assignee_user_id: body.assignee_user_id ?? null,
    created_at: new Date().toISOString(),
    finished_at: null
  }
  return res(ctx.status(201), ctx.json({ data: created }))
})

export const patchTaskStatusOk = rest.patch(`${BASE}/api/tasks/:taskId/status`, (req, res, ctx) => {
  const taskId = parseInt(req.params.taskId as string, 10)
  const body = req.body as any
  const updated = {
    id: taskId,
    project_id: body.project_id ?? null,
    title: body.title || 'Updated',
    status: body.status || 'IN_PROGRESS',
    priority: 'MEDIUM',
    assignee_user_id: null,
    created_at: new Date().toISOString(),
    finished_at: body.status === 'DONE' ? new Date().toISOString() : null
  }
  return res(ctx.status(200), ctx.json({ data: updated }))
})

export const patchTaskStatusConflict = rest.patch(`${BASE}/api/tasks/:taskId/status`, (req, res, ctx) => {
  return res(ctx.status(409), ctx.json({ error_code: 'project_read_only', message: 'Project is read-only', details: {} }))
})

export const patchTaskOk = rest.put(`${BASE}/api/tasks/:taskId`, (req, res, ctx) => {
  const taskId = parseInt(req.params.taskId as string, 10)
  const body = req.body as any
  const updated = {
    id: taskId,
    project_id: body.project_id ?? null,
    title: body.title ?? `Task ${taskId}`,
    status: body.status ?? 'BACKLOG',
    priority: body.priority ?? 'MEDIUM',
    assignee_user_id: body.assignee_user_id ?? null,
    created_at: new Date().toISOString(),
    finished_at: body.status === 'DONE' ? new Date().toISOString() : null
  }
  return res(ctx.status(200), ctx.json({ data: updated }))
})

export const patchTaskConflict = rest.put(`${BASE}/api/tasks/:taskId`, (req, res, ctx) => {
  return res(ctx.status(409), ctx.json({ error_code: 'project_read_only', message: 'Project is read-only', details: {} }))
})

export const deleteTaskOk = rest.delete(`${BASE}/api/tasks/:taskId`, (req, res, ctx) => {
  return res(ctx.status(204))
})

export const deleteTaskConflict = rest.delete(`${BASE}/api/tasks/:taskId`, (req, res, ctx) => {
  return res(ctx.status(409), ctx.json({ error_code: 'project_read_only', message: 'Project is read-only', details: {} }))
})

export const patchProjectOk = rest.put(`${BASE}/api/projects/:projectId`, (req, res, ctx) => {
  const projectId = parseInt(req.params.projectId as string, 10)
  const body = req.body as any
  const updated = {
    id: projectId,
    name: body.name ?? `Project ${projectId}`,
    description: body.description ?? '',
    status: body.status ?? 'ACTIVE',
    created_at: new Date().toISOString(),
    finished_at: body.status === 'ARCHIVED' ? new Date().toISOString() : null
  }
  return res(ctx.status(200), ctx.json({ data: updated }))
})

export const putUserOk = rest.put(`${BASE}/api/users/:userId`, (req, res, ctx) => {
  const userId = parseInt(req.params.userId as string, 10)
  const body = req.body as any
  const updated = {
    id: userId,
    display_name: body.display_name ?? body.name ?? `User ${userId}`,
    email: body.email ?? '',
    is_active: body.is_active ?? true,
    created_at: new Date().toISOString()
  }
  return res(ctx.status(200), ctx.json({ data: updated }))
})

export const patchProjectConflict = rest.put(`${BASE}/api/projects/:projectId`, (req, res, ctx) => {
  return res(ctx.status(409), ctx.json({ error_code: 'project_read_only', message: 'Project is read-only', details: {} }))
})

export const deleteProjectOk = rest.delete(`${BASE}/api/projects/:projectId`, (req, res, ctx) => {
  return res(ctx.status(204))
})

export const deleteProjectConflict = rest.delete(`${BASE}/api/projects/:projectId`, (req, res, ctx) => {
  return res(ctx.status(409), ctx.json({ error_code: 'project_read_only', message: 'Project cannot be deleted', details: {} }))
})

// Export both handlers by default so common request patterns are covered.
// Tests may override with `server.use(...)` to simulate errors.
// Default handlers cover common successful flows; tests can override with `server.use(...)`.
// Default handlers cover common successful flows; tests can override with `server.use(...)`.
// Default handlers cover common successful flows; tests can override with `server.use(...)`.
// Default handlers cover common successful flows; tests can override with `server.use(...)`.
// Default handlers cover common successful flows; tests can override with `server.use(...)`.
export const handlers = [getListProjects, getListUsers, getListProjectTasks, postCreateTaskOk, patchTaskStatusOk, patchTaskOk, deleteTaskOk, patchProjectOk, postCreateUserOk, deleteUserOk, putUserOk, postCreateProjectOk, deleteProjectOk, postCreateTaskConflict, patchTaskStatusConflict, patchTaskConflict, deleteTaskConflict, deleteProjectConflict, patchProjectConflict, postCreateUserConflict, postCreateUserValidation, deleteUserConflict]
