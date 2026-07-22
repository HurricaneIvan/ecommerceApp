import { request } from './client'
import type { Product } from './types'

export function getProducts(): Promise<Product[]> {
  return request<Product[]>('/api/products')
}

export function getProduct(id: string): Promise<Product> {
  return request<Product>(`/api/products/${id}`)
}

export function searchProducts(keyword: string): Promise<Product[]> {
  return request<Product[]>(`/api/products/search?keyword=${encodeURIComponent(keyword)}`)
}
