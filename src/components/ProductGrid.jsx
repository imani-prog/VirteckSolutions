import { useMemo, useState } from 'react'
import { categories, getProductsByCategory } from '../data/products'
import ProductCard from './ProductCard'
import { products } from '../data/products'

export default function ProductGrid() {
  const [category, setCategory] = useState('all')
  const [sort, setSort] = useState('featured')
  const [minPrice, setMinPrice] = useState('')
  const [maxPrice, setMaxPrice] = useState('')
  const [priceRange, setPriceRange] = useState({ min: '', max: '' })

  const filteredProducts = useMemo(() => {
    const visible = products.filter((product) => {
      const matchesCategory = category === 'all' || product.category === category
      const matchesMin = !priceRange.min || product.price >= Number(priceRange.min)
      const matchesMax = !priceRange.max || product.price <= Number(priceRange.max)
      return matchesCategory && matchesMin && matchesMax
    })

    return [...visible].sort((first, second) => {
      if (sort === 'price-low') return first.price - second.price
      if (sort === 'price-high') return second.price - first.price
      if (sort === 'name') return first.name.localeCompare(second.name)
      return 0
    })
  }, [category, priceRange, sort])

  const applyPrice = (event) => {
    event.preventDefault()
    setPriceRange({ min: minPrice, max: maxPrice })
  }

  return (
    <section id="shop" className="mx-auto max-w-7xl px-5 py-10 sm:py-14">
      <div className="grid gap-8 lg:grid-cols-[220px_minmax(0,1fr)] lg:items-start">
        <aside className="rounded-xl border p-4 lg:sticky lg:top-24" style={{ borderColor: 'var(--color-line-soft)' }}>
          <label className="text-xs font-semibold" htmlFor="sort-products">Sort by</label>
          <select
            id="sort-products"
            value={sort}
            onChange={(event) => setSort(event.target.value)}
            className="mt-2 w-full rounded-md border bg-transparent px-2.5 py-2 text-sm"
            style={{ borderColor: 'var(--color-line-soft)', color: 'var(--color-text)' }}
          >
            <option value="featured">Featured</option>
            <option value="name">Name</option>
            <option value="price-low">Price: low to high</option>
            <option value="price-high">Price: high to low</option>
          </select>

          <div className="mt-7">
            <p className="text-xs font-semibold">Categories</p>
            <div className="mt-2 space-y-1">
              <button
                type="button"
                onClick={() => setCategory('all')}
                className={`w-full rounded-md px-2.5 py-2 text-left text-sm ${category === 'all' ? 'font-medium text-white' : ''}`}
                style={{ backgroundColor: category === 'all' ? 'var(--color-signal)' : 'transparent' }}
              >
                All products <span className="float-right text-xs opacity-70">{products.length}</span>
              </button>
              {categories.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setCategory(item.id)}
                  className={`w-full rounded-md px-2.5 py-2 text-left text-sm ${category === item.id ? 'font-medium text-white' : ''}`}
                  style={{ backgroundColor: category === item.id ? 'var(--color-signal)' : 'transparent' }}
                >
                  {item.name} <span className="float-right text-xs opacity-70">{getProductsByCategory(item.id).length}</span>
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={applyPrice} className="mt-7 border-t pt-5" style={{ borderColor: 'var(--color-line-soft)' }}>
            <p className="text-xs font-semibold">Price (Ksh)</p>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <input
                type="number"
                min="0"
                value={minPrice}
                onChange={(event) => setMinPrice(event.target.value)}
                placeholder="Min"
                aria-label="Minimum price"
                className="w-full rounded-md border px-2.5 py-2 text-sm"
                style={{ borderColor: 'var(--color-line-soft)' }}
              />
              <input
                type="number"
                min="0"
                value={maxPrice}
                onChange={(event) => setMaxPrice(event.target.value)}
                placeholder="Max"
                aria-label="Maximum price"
                className="w-full rounded-md border px-2.5 py-2 text-sm"
                style={{ borderColor: 'var(--color-line-soft)' }}
              />
            </div>
            <button type="submit" className="mt-2 w-full rounded-md px-3 py-2 text-sm font-medium text-white" style={{ backgroundColor: 'var(--color-signal)' }}>
              Apply
            </button>
          </form>
        </aside>

        <div>
          <div className="mb-6 flex items-end justify-between border-b pb-3" style={{ borderColor: 'var(--color-line-soft)' }}>
            <div>
              <h1 className="font-display text-2xl font-semibold" style={{ color: 'var(--color-text)' }}>All products</h1>
              <p className="mt-1 text-sm" style={{ color: 'var(--color-text-soft)' }}>{filteredProducts.length} products available</p>
            </div>
          </div>
          {filteredProducts.length > 0 ? (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4">
              {filteredProducts.map((product) => <ProductCard key={product.id} product={product} />)}
            </div>
          ) : (
            <div className="border-t py-12 text-center text-sm" style={{ borderColor: 'var(--color-line-soft)', color: 'var(--color-text-soft)' }}>
              No products match those filters.
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
