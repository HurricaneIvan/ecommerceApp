import { request } from './client'
import type { User, UserRequest } from './types'

export function getUser(id: string): Promise<User> {
  return request<User>(`/api/user/${id}`)
}

// PUT /api/user/{id} returns a plain-text confirmation.
export function updateUser(id: string, body: UserRequest): Promise<string> {
  return request<string>(`/api/user/${id}`, { method: 'PUT', body })
}
