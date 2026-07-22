import { Link } from 'react-router-dom'
import type { Product } from '../api/types'
import { formatPrice } from '../lib/format'

export default function ProductCard({ product }: { product: Product }) {
  const outOfStock = product.stockQuantity <= 0

  return (
    <Link to={`/product/${product.id}`} className="card">
      <div className="card__media">
        {product.imageUrl ? (
          <img src={product.imageUrl} alt={product.name} loading="lazy" />
        ) : (
          <div className="card__placeholder" aria-hidden="true" />
        )}
      </div>
      <div className="card__body">
        {product.category && <p className="card__eyebrow">{product.category}</p>}
        <h3 className="card__title">{product.name}</h3>
        <p className="card__price">
          {formatPrice(product.price)}
          {outOfStock && <span className="card__stock"> · Sold out</span>}
        </p>
      </div>
    </Link>
  )
}
