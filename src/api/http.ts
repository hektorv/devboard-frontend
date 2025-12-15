export type ApiError = { error_code: string; message: string; details?: any; trace_id?: string }

export async function http<T = any>(input: RequestInfo, init?: RequestInit): Promise<T> {
  const controller = new AbortController()
  const signal = init?.signal ?? controller.signal
  // In node (tests) fetch needs absolute URLs. If a relative path is provided, prefix with localhost.
  let requestInput: RequestInfo = input
  if (typeof input === 'string' && input.startsWith('/')) {
    const base = (globalThis as any).TEST_API_BASE ?? 'http://localhost'
    requestInput = `${base}${input}`
  }

  const res = await fetch(requestInput, { ...init, signal, headers: { 'Content-Type': 'application/json', ...(init?.headers || {}) } })
  const text = await res.text()
  let payload: any = null
  try { payload = text ? JSON.parse(text) : null } catch (e) { /* ignore invalid json */ }

  if (!res.ok) {
    const err: ApiError = payload ?? { error_code: 'http_error', message: res.statusText }
    throw err
  }
  return payload as T
}
