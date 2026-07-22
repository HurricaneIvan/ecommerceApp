import { useEffect, useState } from 'react'
import Hero from '../components/Hero'
import ProductGrid from '../components/ProductGrid'
import Reveal from '../components/Reveal'
import { getProducts } from '../api/products'
import type { Product } from '../api/types'

export default function Home() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    getProducts()
      .then(setProducts)
      .catch((e) => setError(e instanceof Error ? e.message : 'Failed to load'))
      .finally(() => setLoading(false))
  }, [])

  return (
    <>
      <Hero
        eyebrow="Store"
        title="The best way to buy the products you love."
        subtitle="Explore the lineup. Built on your ecom-application API."
        theme="dark"
        primary={{ label: 'Shop the latest', to: '#lineup' }}
        secondary={{ label: 'Explore the store', to: '#lineup' }}
      />

      <section id="lineup" className="section">
        <div className="section__head">
          <Reveal>
            <h2 className="section__title">The lineup.</h2>
          </Reveal>
        </div>

        {loading && <p className="state">Loading products…</p>}
        {error && (
          <div className="state state--error">
            <p>Couldn’t reach the API: {error}</p>
            <p className="state__hint">
              Is the Spring Boot app running on <code>:8080</code>? Have you seeded products with{' '}
              <code>npm run seed</code>?
            </p>
          </div>
        )}
        {!loading && !error && products.length === 0 && (
          <div className="state">
            <p>No products yet.</p>
            <p className="state__hint">
              Run <code>npm run seed</code> to populate the catalog, then refresh.
            </p>
          </div>
        )}
        {!loading && !error && products.length > 0 && <ProductGrid products={products} />}
      </section>
    </>
  )
}
