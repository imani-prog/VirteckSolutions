import { useMemo, useState } from 'react'
import { categories, products } from '../data/products'
import ProductCard from './ProductCard'

const deals = products.filter((product) => product.badge === 'Deal')

export default function DealsStrip() {
  const [category, setCategory] = useState('all')
  const [sort, setSort] = useState('featured')
  const visibleDeals = useMemo(() => {
    const filtered = deals.filter((product) => category === 'all' || product.category === category)
    return [...filtered].sort((first, second) => {
      if (sort === 'price-low') return first.price - second.price
      if (sort === 'price-high') return second.price - first.price
      return 0
    })
  }, [category, sort])

  return (
    <section id="deals" className="mx-auto max-w-7xl px-5 py-10 sm:py-14">
      <div className="grid gap-8 lg:grid-cols-[220px_minmax(0,1fr)] lg:items-start">
        <aside className="rounded-xl border p-4 lg:sticky lg:top-24" style={{ borderColor: 'var(--color-line-soft)' }}>
          <label className="text-xs font-semibold" htmlFor="sort-deals">Sort by</label>
          <select
            id="sort-deals"
            value={sort}
            onChange={(event) => setSort(event.target.value)}
            className="mt-2 w-full rounded-md border bg-transparent px-2.5 py-2 text-sm"
            style={{ borderColor: 'var(--color-line-soft)', color: 'var(--color-text)' }}
          >
            <option value="featured">Featured</option>
            <option value="price-low">Price: low to high</option>
            <option value="price-high">Price: high to low</option>
          </select>

          <div className="mt-7">
            <p className="text-xs font-semibold">Deal categories</p>
            <div className="mt-2 space-y-1">
              <button
                type="button"
                onClick={() => setCategory('all')}
                className={`w-full rounded-md px-2.5 py-2 text-left text-sm ${category === 'all' ? 'font-medium text-white' : ''}`}
                style={{ backgroundColor: category === 'all' ? 'var(--color-signal)' : 'transparent' }}
              >
                All deals <span className="float-right text-xs opacity-70">{deals.length}</span>
              </button>
              {categories.map((item) => {
                const count = deals.filter((product) => product.category === item.id).length
                if (count === 0) return null
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setCategory(item.id)}
                    className={`w-full rounded-md px-2.5 py-2 text-left text-sm ${category === item.id ? 'font-medium text-white' : ''}`}
                    style={{ backgroundColor: category === item.id ? 'var(--color-signal)' : 'transparent' }}
                  >
                    {item.name} <span className="float-right text-xs opacity-70">{count}</span>
                  </button>
                )
              })}
            </div>
          </div>
        </aside>

        <div>
          <div className="mb-6 flex items-end justify-between border-b pb-3" style={{ borderColor: 'var(--color-line-soft)' }}>
            <div>
              <h1 className="font-display text-2xl font-semibold" style={{ color: 'var(--color-text)' }}>Current deals</h1>
              <p className="mt-1 text-sm" style={{ color: 'var(--color-text-soft)' }}>{visibleDeals.length} price drops this week</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4">
            {visibleDeals.map((product) => <ProductCard key={product.id} product={product} />)}
          </div>
        </div>
      </div>
    </section>
  )
}
