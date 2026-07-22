// Thin fetch wrapper around the ecom-application REST API.
//
// In dev, requests go to a relative `/api/...` path which Vite proxies to
// http://localhost:8080 (see vite.config.ts). Override with VITE_API_BASE for
// a deployed backend.

const BASE = import.meta.env.VITE_API_BASE ?? ''

export class ApiError extends Error {
  status: number
  body: string
  constructor(status: number, body: string) {
    super(`API ${status}: ${body || '(no body)'}`)
    this.status = status
    this.body = body
  }
}

interface RequestOptions {
  method?: string
  body?: unknown
  /** Sent as the X-User-ID header — required by cart & order endpoints. */
  userId?: string | null
  headers?: Record<string, string>
}

export async function request<T>(path: string, opts: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, userId, headers = {} } = opts

  const finalHeaders: Record<string, string> = { ...headers }
  if (body !== undefined) finalHeaders['Content-Type'] = 'application/json'
  if (userId) finalHeaders['X-User-ID'] = userId

  // Attach the JWT if the user is signed in. The gateway forwards Authorization
  // downstream; backend enforcement is a future step.
  const token = localStorage.getItem('ecom.token')
  if (token && !finalHeaders['Authorization']) finalHeaders['Authorization'] = `Bearer ${token}`

  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: finalHeaders,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  })

  if (!res.ok) {
    const text = await res.text().catch(() => '')
    throw new ApiError(res.status, text)
  }

  // 204 No Content / empty bodies (e.g. cart add returns 201 with no body).
  if (res.status === 204 || res.status === 201) {
    const text = await res.text().catch(() => '')
    return (text ? safeJson(text) : undefined) as T
  }

  const text = await res.text()
  return (text ? safeJson(text) : undefined) as T
}

function safeJson(text: string): unknown {
  try {
    return JSON.parse(text)
  } catch {
    return text
  }
}
