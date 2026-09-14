import { useEffect, useMemo, useState } from 'react'
import { SlidersHorizontal } from 'lucide-react'
import { categories, products } from '../data/products'
import ProductCard from './ProductCard'
import SortMenu from './SortMenu'
import { useNavigate, useSearchParams } from 'react-router-dom'

const deals = products.filter((product) => product.badge === 'Deal')

export default function DealsStrip() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const queryCategory = searchParams.get('category') || 'all'
  const [category, setCategory] = useState(queryCategory)
  const [sort, setSort] = useState('featured')
  const [filtersOpen, setFiltersOpen] = useState(false)

  useEffect(() => {
    setCategory(queryCategory)
  }, [queryCategory])

  const selectCategory = (categoryId) => {
    setFiltersOpen(false)
    navigate(categoryId === 'all' ? '/deals' : `/deals?category=${categoryId}`)
  }
  const visibleDeals = useMemo(() => {
    const filtered = deals.filter((product) => category === 'all' || product.category === category)
    return [...filtered].sort((first, second) => {
      if (sort === 'price-low') return first.price - second.price
      if (sort === 'price-high') return second.price - first.price
      return 0
    })
  }, [category, sort])

  const selectedCategoryName = categories.find((item) => item.id === category)?.name

  return (
    <section id="deals" className="w-full px-5 py-10 sm:py-14">
      <div className="grid gap-8 lg:grid-cols-[220px_minmax(0,1fr)] lg:items-start">
        <aside className="hidden rounded-xl border border-gray-300 p-4 lg:sticky lg:top-24 lg:block">
          <label className="text-xs font-semibold" htmlFor="sort-deals">Sort by</label>
          <SortMenu
            id="sort-deals"
            value={sort}
            onChange={setSort}
            options={[
              { value: 'featured', label: 'Featured' },
              { value: 'price-low', label: 'Price: low to high' },
              { value: 'price-high', label: 'Price: high to low' },
            ]}
          />

          <div className="mt-7">
            <p className="text-xs font-semibold">Deal categories</p>
            <div className="mt-2 space-y-1">
              <button
                type="button"
                onClick={() => selectCategory('all')}
                className={`w-full cursor-pointer rounded-md px-2.5 py-2 text-left text-sm hover:bg-orange-500 hover:text-white ${category === 'all' ? 'font-medium text-white' : ''}`}
                style={{ backgroundColor: category === 'all' ? 'var(--color-signal)' : undefined }}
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
                    onClick={() => selectCategory(item.id)}
                    className={`w-full cursor-pointer rounded-md px-2.5 py-2 text-left text-sm hover:bg-orange-500 hover:text-white ${category === item.id ? 'font-medium text-white' : ''}`}
                    style={{ backgroundColor: category === item.id ? 'var(--color-signal)' : undefined }}
                  >
                    {item.name} <span className="float-right text-xs opacity-70">{count}</span>
                  </button>
                )
              })}
            </div>
          </div>
        </aside>

        <div>
          <button
            type="button"
            onClick={() => setFiltersOpen((current) => !current)}
            aria-expanded={filtersOpen}
            className="mb-3 inline-flex items-center gap-2 rounded-md border px-3 py-2 text-sm font-medium lg:hidden"
            style={{ borderColor: 'var(--color-line-soft)', color: 'var(--color-text)' }}
          >
            <SlidersHorizontal className="h-4 w-4" />
            Filters
          </button>
          {filtersOpen && (
            <div className="mb-4 rounded-xl border border-gray-300 p-3 lg:hidden">
              <label className="text-xs font-semibold" htmlFor="sort-deals-mobile">Sort by</label>
              <SortMenu
                id="sort-deals-mobile"
                value={sort}
                onChange={setSort}
                options={[
                  { value: 'featured', label: 'Featured' },
                  { value: 'price-low', label: 'Price: low to high' },
                  { value: 'price-high', label: 'Price: high to low' },
                ]}
              />
              <div className="mt-4">
                <p className="text-xs font-semibold">Deal categories</p>
                <div className="mt-2 space-y-1">
                  <button
                    type="button"
                    onClick={() => selectCategory('all')}
                    className={`w-full cursor-pointer rounded-md px-2.5 py-2 text-left text-sm hover:bg-orange-500 hover:text-white ${category === 'all' ? 'font-medium text-white' : ''}`}
                    style={{ backgroundColor: category === 'all' ? 'var(--color-signal)' : undefined }}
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
                        onClick={() => selectCategory(item.id)}
                        className={`w-full cursor-pointer rounded-md px-2.5 py-2 text-left text-sm hover:bg-orange-500 hover:text-white ${category === item.id ? 'font-medium text-white' : ''}`}
                        style={{ backgroundColor: category === item.id ? 'var(--color-signal)' : undefined }}
                      >
                        {item.name} <span className="float-right text-xs opacity-70">{count}</span>
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>
          )}
          <div className="mb-6 flex items-end justify-between pb-3">
            <div>
              <h1 className=" text-2xl font-semibold" >{selectedCategoryName || 'Current deals'}</h1>
              <p className="mt-1 text-sm text-gray-600">{visibleDeals.length} {selectedCategoryName ? 'deals available' : 'price drops this week'}</p>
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
