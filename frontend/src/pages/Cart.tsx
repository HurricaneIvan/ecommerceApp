import { Link } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { useUser } from '../context/UserContext'
import { formatPrice } from '../lib/format'

export default function Cart() {
  const { items, subtotal, loading, error, remove } = useCart()
  const { isAuthenticated } = useUser()

  if (!isAuthenticated)
    return (
      <div className="bag bag--empty">
        <h1 className="bag__title">Sign in to see your bag.</h1>
        <Link to="/login" className="btn">
          Sign In
        </Link>
      </div>
    )

  if (loading) return <p className="state">Loading your bag…</p>

  if (error)
    return (
      <div className="state state--error">
        <p>Couldn’t load your bag: {error}</p>
        <p className="state__hint">
          Cart calls send an <code>X-User-ID</code> header. Make sure that user exists (run{' '}
          <code>npm run seed</code>) and the API is up on <code>:8080</code>.
        </p>
      </div>
    )

  if (items.length === 0)
    return (
      <div className="bag bag--empty">
        <h1 className="bag__title">Your bag is empty.</h1>
        <Link to="/" className="link-cta">
          Continue shopping
        </Link>
      </div>
    )

  return (
    <div className="bag">
      <h1 className="bag__title">Review your bag.</h1>

      <ul className="bag__list">
        {items.map((item) => (
          <li key={item.id} className="bag__row">
            <div className="bag__media">
              {item.product.imageUrl ? (
                <img src={item.product.imageUrl} alt={item.product.name} />
              ) : (
                <div className="card__placeholder" />
              )}
            </div>
            <div className="bag__meta">
              <Link to={`/product/${item.product.id}`} className="bag__name">
                {item.product.name}
              </Link>
              <p className="bag__cat">{item.product.category}</p>
              <p className="bag__qty">Qty: {item.quantity}</p>
              <button className="bag__remove" onClick={() => remove(item.product.id)}>
                Remove
              </button>
            </div>
            <div className="bag__price">{formatPrice(item.price)}</div>
          </li>
        ))}
      </ul>

      <div className="bag__summary">
        <div className="bag__subtotal">
          <span>Subtotal</span>
          <span>{formatPrice(subtotal)}</span>
        </div>
        <p className="bag__note">Free delivery and free returns.</p>
        <Link to="/checkout" className="btn">
          Check Out
        </Link>
      </div>
    </div>
  )
}
