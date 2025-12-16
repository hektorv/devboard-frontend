export type ApiError = { error_code: string; message: string; details?: any; trace_id?: string }

export async function http<T = any>(input: RequestInfo, init?: RequestInit): Promise<T> {
  const controller = new AbortController()
  const signal = init?.signal ?? controller.signal
  // In non-browser environments (tests/Node) fetch needs absolute URLs. Only
  // prefix relative paths when running outside the browser. In the browser
  // we want to keep relative URLs so the dev server or proxy handles them
  // (avoids CORS issues).
  let requestInput: RequestInfo = input
  const isBrowser = typeof window !== 'undefined' && typeof window.document !== 'undefined'
  const isTest = (typeof process !== 'undefined' && process.env && process.env.NODE_ENV === 'test')
  // Prefix relative URLs when not running in a real browser, or when running
  // tests (Vitest jsdom environment sets NODE_ENV='test'). Also allow an
  // explicit `TEST_API_BASE` override.
  if ((isTest || !isBrowser || (globalThis as any).TEST_API_BASE) && typeof input === 'string' && input.startsWith('/')) {
    const base = (globalThis as any).TEST_API_BASE ?? 'http://localhost'
    requestInput = `${base}${input}`
  }

  console.log('HTTP Request:', requestInput, init);

  const res = await fetch(requestInput, { ...init, signal, headers: { 'Content-Type': 'application/json', ...(init?.headers || {}) } })
  const text = await res.text()
  let payload: any = null
  try { payload = text ? JSON.parse(text) : null } catch (e) { /* ignore invalid json */ }

  console.log('HTTP Response:', res.status, payload);

  if (!res.ok) {
    const err: ApiError = payload ?? { error_code: 'http_error', message: res.statusText }
    throw err
  }
  return payload as T
}
