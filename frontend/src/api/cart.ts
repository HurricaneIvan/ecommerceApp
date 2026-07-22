import { request } from './client'
import type { CartItem } from './types'

export function getCart(userId: string): Promise<CartItem[]> {
  return request<CartItem[]>('/api/cart', { userId })
}

export function addToCart(userId: string, productId: number, quantity: number): Promise<void> {
  return request<void>('/api/cart', {
    method: 'POST',
    userId,
    body: { productId, quantity },
  })
}

export function removeFromCart(userId: string, productId: number): Promise<void> {
  return request<void>(`/api/cart/items/${productId}`, {
    method: 'DELETE',
    userId,
  })
}
