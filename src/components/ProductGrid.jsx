import { useEffect, useMemo, useState } from 'react'
import { categories, getProductsByCategory } from '../data/products'
import ProductCard from './ProductCard'
import { products } from '../data/products'
import SortMenu from './SortMenu'
import { useNavigate, useSearchParams } from 'react-router-dom'

export default function ProductGrid({ horizontalFilters = false }) {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const queryCategory = searchParams.get('category') || 'all'
  const [category, setCategory] = useState(queryCategory)
  const [sort, setSort] = useState('featured')
  const [minPrice, setMinPrice] = useState('')
  const [maxPrice, setMaxPrice] = useState('')
  const [priceRange, setPriceRange] = useState({ min: '', max: '' })

  useEffect(() => {
    setCategory(queryCategory)
  }, [queryCategory])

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

  const selectedCategoryName = categories.find((item) => item.id === category)?.name || 'All products'

  const applyPrice = (event) => {
    event.preventDefault()
    setPriceRange({ min: minPrice, max: maxPrice })
  }

  const selectCategory = (categoryId) => {
    if (horizontalFilters && categoryId !== 'all') {
      navigate(`/shop?category=${categoryId}`)
      return
    }
    setCategory(categoryId)
  }

  const categoryControls = (
    <div className={horizontalFilters ? 'flex min-w-max gap-2' : 'mt-2 space-y-1'}>
      <button
        type="button"
        onClick={() => selectCategory('all')}
        className={`cursor-pointer rounded-md px-2.5 border border-gray-300 py-2 text-left text-sm hover:bg-orange-500 hover:text-white ${category === 'all' ? 'font-medium text-white border border-gray-300' : ''} ${horizontalFilters ? 'border border-gray-300' : 'w-full'}`}
        style={{
          backgroundColor: category === 'all' ? 'var(--color-signal)' : undefined,
          
        }}
      >
        All products <span className="ml-3 text-xs opacity-70">{products.length}</span>
      </button>
      {categories.map((item) => (
        <button
          key={item.id}
          type="button"
          onClick={() => selectCategory(item.id)}
          className={`cursor-pointer rounded-md px-2.5 py-2 text-left text-sm hover:bg-orange-500 hover:text-white ${category === item.id ? 'font-medium text-white' : ''} ${horizontalFilters ? 'border border-gray-300' : 'w-full'}`}
          style={{
            backgroundColor: category === item.id ? 'var(--color-signal)' : undefined,
            borderColor: horizontalFilters ? 'var(--color-line-soft)' : undefined,
          }}
        >
          {item.name} <span className="ml-3 text-xs opacity-70">{getProductsByCategory(item.id).length}</span>
        </button>
      ))}
    </div>
  )

  const sortMenu = (
    <SortMenu
      id={horizontalFilters ? 'sort-home-products' : 'sort-products'}
      value={sort}
      onChange={setSort}
      options={[
        { value: 'featured', label: 'Featured' },
        { value: 'name', label: 'Name' },
        { value: 'price-low', label: 'Price: low to high' },
        { value: 'price-high', label: 'Price: high to low' },
      ]}
    />
  )

  const priceForm = (
    <form onSubmit={applyPrice} className=" pt-5" style={{ borderColor: 'var(--color-line-soft)' }}>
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
  )

  return (
    <section id="shop" className="w-full px-5 py-10 sm:py-14">
      {horizontalFilters ? (
        <div className="mb-8 overflow-x-auto py-3" style={{ borderColor: 'var(--color-line-soft)' }}>
          <div>
            <h2 className="mb-3 font-display text-2xl font-semibold" style={{ color: 'var(--color-text)' }}>
              Available Products
            </h2>
            {categoryControls}
          </div>
        </div>
      ) : null}

      <div className={horizontalFilters ? '' : 'grid gap-8 lg:grid-cols-[220px_minmax(0,1fr)] lg:items-start'}>
        {!horizontalFilters && (
          <aside className="rounded-xl border border-gray-300 p-4 lg:sticky lg:top-24">
            <label className="text-xs font-semibold" htmlFor="sort-products">Sort by</label>
            {sortMenu}
            <div className="mt-7">
              <p className="text-xs font-semibold">Categories</p>
              {categoryControls}
            </div>
            <div className="mt-7">{priceForm}</div>
          </aside>
        )}

        <div>
          {!horizontalFilters && (
            <div className="mb-6 flex items-end justify-between pb-3" style={{ borderColor: 'var(--color-line-soft)' }}>
              <div>
                <h1 className="font-display text-2xl font-semibold">{selectedCategoryName}</h1>
                <p className="mt-1 text-sm text-gray-600" >{filteredProducts.length} products available</p>
              </div>
            </div>
          )}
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
