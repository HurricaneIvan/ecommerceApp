// Mirrors the Spring Boot DTOs / entities returned by the ecom-application API.
// Note: the backend serialises BigDecimal as a JSON number and `id`s on
// ProductResponse/UserResponse as strings, so the types below match the wire
// format, not the Java field types.

export type OrderStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'SHIPPED'
  | 'DELIVERED'
  | 'CANCELLED'

export type UserRole = 'CUSTOMER' | 'ADMIN'

// GET /api/products, /api/products/{id}, /api/products/search
export interface Product {
  id: string
  name: string
  description: string
  price: number
  stockQuantity: number
  category: string
  imageUrl: string
  active: boolean
}

// POST/PUT /api/products body
export interface ProductRequest {
  name: string
  description: string
  price: number
  stockQuantity: number
  category: string
  imageUrl: string
}

// A single line in the product (as embedded inside a CartItem).
export interface CartProduct {
  id: number
  name: string
  description: string
  price: number
  stockQuantity: number
  category: string
  imageUrl: string
  active: boolean
}

// GET /api/cart returns the raw CartItem entities. `price` here is the LINE
// total (unit price * quantity) as computed by CartService, while the unit
// price lives on the nested product.
export interface CartItem {
  id: number
  product: CartProduct
  quantity: number
  price: number
  createdAt: string
  updatedAt: string
}

// POST /api/cart body
export interface CartItemRequest {
  productId: number
  quantity: number
}

// OrderResponse.items
export interface OrderItem {
  id: number
  productId: number
  quantity: number
  price: number
  subtotal: number
}

// POST /api/order response
export interface OrderResponse {
  id: number
  totalAmount: number
  status: OrderStatus
  items: OrderItem[]
  createdAt: string
}

export interface Address {
  street: string
  city: string
  state: string
  country: string
  zipcode: string
}

// GET /api/user/{id}
export interface User {
  id: string
  firstName: string
  lastName: string
  email: string
  phone: string
  role: UserRole
  address: Address | null
}

// PUT /api/user/{id} body (also the shape user-service accepts on POST /api/user)
export interface UserRequest {
  firstName: string
  lastName: string
  email: string
  phone: string
  address: Address | null
}

// POST /api/auth/register body
export interface RegisterRequest {
  firstName: string
  lastName: string
  email: string
  phone: string
  password: string
  address: Address | null
}

// POST /api/auth/login body
export interface LoginRequest {
  email: string
  password: string
}

// POST /api/auth/login and /api/auth/register response
export interface AuthResponse {
  token: string
  user: User
}
