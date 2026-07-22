import type { Product } from '../api/types'
import ProductCard from './ProductCard'
import Reveal from './Reveal'

export default function ProductGrid({ products }: { products: Product[] }) {
  return (
    <div className="grid">
      {products.map((product, i) => (
        <Reveal key={product.id} delay={(i % 3) * 80}>
          <ProductCard product={product} />
        </Reveal>
      ))}
    </div>
  )
}
