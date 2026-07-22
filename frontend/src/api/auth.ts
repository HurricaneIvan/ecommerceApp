import { request } from './client'
import type { AuthResponse, LoginRequest, RegisterRequest } from './types'

// POST /api/auth/login → { token, user }.  Throws ApiError(401) on bad creds.
export function login(body: LoginRequest): Promise<AuthResponse> {
  return request<AuthResponse>('/api/auth/login', { method: 'POST', body })
}

// POST /api/auth/register → { token, user }.  Throws ApiError(409) if email taken.
export function register(body: RegisterRequest): Promise<AuthResponse> {
  return request<AuthResponse>('/api/auth/register', { method: 'POST', body })
}
