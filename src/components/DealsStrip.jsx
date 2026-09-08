import { products } from '../data/products'
import ProductCard from './ProductCard'

export default function DealsStrip() {
  const deals = products.filter((p) => p.badge === 'Deal')
  if (deals.length === 0) return null

  return (
    <section id="deals" className="mx-auto max-w-6xl px-5 pt-14">
      <div className="mb-5 flex items-baseline gap-3 border-b pb-3" style={{ borderColor: 'var(--color-line-soft)' }}>
        <h2 className="font-display text-xl font-semibold" style={{ color: 'var(--color-text)' }}>
          Current deals
        </h2>
        <span className="spec-tag">{deals.length} price drops this week</span>
      </div>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {deals.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  )
}
