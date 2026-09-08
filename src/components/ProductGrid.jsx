import { categories, getProductsByCategory } from '../data/products'
import ProductCard from './ProductCard'
import { ArrowIcon } from './Icons'

export default function ProductGrid() {
  return (
    <section id="shop" className="mx-auto max-w-6xl px-5 py-14">
      {categories.map((cat) => {
        const items = getProductsByCategory(cat.id)
        if (items.length === 0) return null
        return (
          <div key={cat.id} id={`cat-${cat.id}`} className="mb-14 scroll-mt-20 last:mb-0">
            <div className="mb-5 flex items-end justify-between border-b pb-3" style={{ borderColor: 'var(--color-line-soft)' }}>
              <h2 className="font-display text-xl font-semibold" style={{ color: 'var(--color-text)' }}>
                {cat.name}
              </h2>
              <a href="#shop" className="flex items-center gap-1 text-sm" style={{ color: 'var(--color-signal)' }}>
                See all <ArrowIcon className="h-3.5 w-3.5" />
              </a>
            </div>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {items.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        )
      })}
    </section>
  )
}
