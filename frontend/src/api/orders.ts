import { request } from './client'
import type { OrderResponse } from './types'

// Wired to the INTENDED endpoint. Heads up: the backend OrderController is
// currently annotated `@RestController("/api/order")`, which sets a bean name
// rather than a path — so this route won't resolve until that's changed to
// `@RestController @RequestMapping("/api/order")`. Checkout will surface the
// resulting error until the one-line backend fix lands.
export function createOrder(userId: string): Promise<OrderResponse> {
  return request<OrderResponse>('/api/order', {
    method: 'POST',
    userId,
  })
}
