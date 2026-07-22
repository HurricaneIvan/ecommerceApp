import { useEffect, useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { getProduct } from '../api/products'
import type { Product } from '../api/types'
import { useCart } from '../context/CartContext'
import { useUser } from '../context/UserContext'
import { formatPrice } from '../lib/format'

export default function ProductDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { add } = useCart()
  const { isAuthenticated } = useUser()

  const [product, setProduct] = useState<Product | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [qty, setQty] = useState(1)
  const [adding, setAdding] = useState(false)
  const [added, setAdded] = useState(false)

  useEffect(() => {
    if (!id) return
    setLoading(true)
    getProduct(id)
      .then(setProduct)
      .catch((e) => setError(e instanceof Error ? e.message : 'Not found'))
      .finally(() => setLoading(false))
  }, [id])

  const handleAdd = async () => {
    if (!product) return
    setAdding(true)
    setError(null)
    try {
      await add(Number(product.id), qty)
      setAdded(true)
      setTimeout(() => setAdded(false), 2000)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not add to bag')
    } finally {
      setAdding(false)
    }
  }

  if (loading) return <p className="state">Loading…</p>
  if (error && !product)
    return (
      <div className="state state--error">
        <p>{error}</p>
        <Link to="/" className="link-cta">
          Back to store
        </Link>
      </div>
    )
  if (!product) return null

  const outOfStock = product.stockQuantity <= 0

  return (
    <article className="pdp">
      <div className="pdp__media">
        {product.imageUrl ? (
          <img src={product.imageUrl} alt={product.name} />
        ) : (
          <div className="card__placeholder" />
        )}
      </div>

      <div className="pdp__info">
        {product.category && <p className="pdp__eyebrow">{product.category}</p>}
        <h1 className="pdp__title">{product.name}</h1>
        <p className="pdp__price">{formatPrice(product.price)}</p>
        <p className="pdp__desc">{product.description}</p>

        <p className={`pdp__stock ${outOfStock ? 'pdp__stock--out' : ''}`}>
          {outOfStock ? 'Currently unavailable' : `In stock · ${product.stockQuantity} available`}
        </p>

        {!outOfStock && (
          <div className="pdp__qty">
            <label htmlFor="qty">Quantity</label>
            <select
              id="qty"
              value={qty}
              onChange={(e) => setQty(Number(e.target.value))}
            >
              {Array.from({ length: Math.min(10, product.stockQuantity) }, (_, i) => i + 1).map(
                (n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ),
              )}
            </select>
          </div>
        )}

        {isAuthenticated ? (
          <div className="pdp__actions">
            <button
              className="btn"
              disabled={outOfStock || adding}
              onClick={handleAdd}
            >
              {adding ? 'Adding…' : added ? 'Added ✓' : 'Add to Bag'}
            </button>
            <button
              className="btn btn--secondary"
              disabled={outOfStock}
              onClick={async () => {
                await handleAdd()
                navigate('/cart')
              }}
            >
              Buy
            </button>
          </div>
        ) : (
          <div className="pdp__actions">
            <Link to="/login" className="btn">
              Sign in to buy
            </Link>
          </div>
        )}

        {error && <p className="pdp__error">{error}</p>}

        <Link to="/" className="pdp__back">
          ‹ Back to store
        </Link>
      </div>
    </article>
  )
}
