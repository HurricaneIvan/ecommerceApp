import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import * as cartApi from '../api/cart'
import type { CartItem } from '../api/types'
import { useUser } from './UserContext'

interface CartContextValue {
  items: CartItem[]
  count: number
  subtotal: number
  loading: boolean
  error: string | null
  refresh: () => Promise<void>
  add: (productId: number, quantity?: number) => Promise<void>
  remove: (productId: number) => Promise<void>
}

const CartContext = createContext<CartContextValue | null>(null)

export function CartProvider({ children }: { children: ReactNode }) {
  const { userId } = useUser()
  const [items, setItems] = useState<CartItem[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const refresh = useCallback(async () => {
    if (!userId) {
      // Signed out — nothing to show.
      setItems([])
      setError(null)
      return
    }
    setLoading(true)
    setError(null)
    try {
      setItems(await cartApi.getCart(userId))
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load cart')
    } finally {
      setLoading(false)
    }
  }, [userId])

  useEffect(() => {
    void refresh()
  }, [refresh])

  const add = useCallback(
    async (productId: number, quantity = 1) => {
      if (!userId) throw new Error('Please log in to add items to your bag.')
      await cartApi.addToCart(userId, productId, quantity)
      await refresh()
    },
    [userId, refresh],
  )

  const remove = useCallback(
    async (productId: number) => {
      if (!userId) return
      await cartApi.removeFromCart(userId, productId)
      await refresh()
    },
    [userId, refresh],
  )

  // `price` on a CartItem is already the line total (unit * qty), per the
  // backend CartService.
  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + (item.price ?? 0), 0),
    [items],
  )
  const count = useMemo(
    () => items.reduce((sum, item) => sum + (item.quantity ?? 0), 0),
    [items],
  )

  const value: CartContextValue = {
    items,
    count,
    subtotal,
    loading,
    error,
    refresh,
    add,
    remove,
  }

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used within a CartProvider')
  return ctx
}
