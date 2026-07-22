import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { useUser } from '../context/UserContext'
import { createOrder } from '../api/orders'
import type { OrderResponse } from '../api/types'
import { formatPrice } from '../lib/format'

type Stage = 'review' | 'placing' | 'done'

export default function Checkout() {
  const { items, subtotal, refresh } = useCart()
  const { userId, isAuthenticated } = useUser()

  const [stage, setStage] = useState<Stage>('review')
  const [order, setOrder] = useState<OrderResponse | null>(null)
  const [error, setError] = useState<string | null>(null)

  const placeOrder = async () => {
    if (!userId) return
    setStage('placing')
    setError(null)
    try {
      const result = await createOrder(userId)
      setOrder(result)
      setStage('done')
      await refresh() // backend clears the cart server-side after ordering
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Order failed')
      setStage('review')
    }
  }

  if (stage === 'done' && order) {
    return (
      <div className="checkout checkout--done">
        <div className="checkout__check">✓</div>
        <h1 className="checkout__title">Thank you for your order.</h1>
        <p className="checkout__sub">
          Order #{order.id} · {order.status}
        </p>
        <p className="checkout__total">{formatPrice(order.totalAmount)}</p>
        <Link to="/" className="btn">
          Continue shopping
        </Link>
      </div>
    )
  }

  if (!isAuthenticated) {
    return (
      <div className="checkout">
        <h1 className="checkout__title">Sign in to check out.</h1>
        <Link to="/login" className="btn">
          Sign In
        </Link>
      </div>
    )
  }

  if (items.length === 0) {
    return (
      <div className="checkout">
        <h1 className="checkout__title">Nothing to check out.</h1>
        <Link to="/" className="link-cta">
          Back to store
        </Link>
      </div>
    )
  }

  return (
    <div className="checkout">
      <h1 className="checkout__title">Check out.</h1>

      <div className="checkout__grid">
        <section className="checkout__panel">
          <h2 className="checkout__h2">Order summary</h2>
          <ul className="checkout__items">
            {items.map((item) => (
              <li key={item.id}>
                <span>
                  {item.product.name} × {item.quantity}
                </span>
                <span>{formatPrice(item.price)}</span>
              </li>
            ))}
          </ul>
          <div className="checkout__line checkout__line--total">
            <span>Total</span>
            <span>{formatPrice(subtotal)}</span>
          </div>
        </section>

        <aside className="checkout__pay">
          <p className="checkout__paynote">
            This places the order against <code>POST /api/order</code> (order-service) as user{' '}
            <code>{userId}</code>. order-service reads your cart from cart-service, saves the order,
            and clears the cart. No payment is collected.
          </p>
          <button className="btn" disabled={stage === 'placing'} onClick={placeOrder}>
            {stage === 'placing' ? 'Placing order…' : 'Place Order'}
          </button>
          {error && (
            <div className="checkout__error">
              <p>{error}</p>
            </div>
          )}
          <Link to="/cart" className="checkout__back">
            ‹ Back to bag
          </Link>
        </aside>
      </div>
    </div>
  )
}
