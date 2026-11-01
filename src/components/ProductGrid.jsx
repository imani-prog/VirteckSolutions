import { useEffect, useMemo, useState } from 'react'
import { Grid2X2, List, SlidersHorizontal, X } from 'lucide-react'
import { categories } from '../data/products'
import ProductCard from './ProductCard'
import { isPublicProduct } from '../data/products'
import { getProducts } from '../admin/adminStore'
import SortMenu from './SortMenu'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { formatKes } from '../config'
import { PERSONALIZATION_KEYS, readLocalStorage, writeLocalStorage } from '../utils/personalization'


export default function ProductGrid({ horizontalFilters = false, catalogMode = 'shop' }) {
  const navigate = useNavigate()
  const location = useLocation()
  const [searchParams] = useSearchParams()
  const products = useMemo(() => getProducts().filter(isPublicProduct), [])
  const catalogProducts = catalogMode === 'deals'
    ? products.filter((product) => product.badge === 'Deal')
    : products
  const customerShop = location.pathname.startsWith('/customer/')
  const customerCatalog = location.pathname.startsWith('/customer/catalog')
  const routeBase = customerCatalog ? '/customer/catalog' : customerShop ? '/customer/shop' : catalogMode === 'deals' ? '/deals' : '/shop'
  const queryCategory = searchParams.get('category') || 'all'
  const query = searchParams.get('q')?.trim() || ''
  const savedPreferences = readLocalStorage(PERSONALIZATION_KEYS.shopPreferences, {})
  const [category, setCategory] = useState(queryCategory)
  const [brand, setBrand] = useState(savedPreferences.brand || 'all')
  const [availability, setAvailability] = useState(savedPreferences.availability || 'all')
  const [sort, setSort] = useState(savedPreferences.sort || 'featured')
  const [minPrice, setMinPrice] = useState(savedPreferences.minPrice || '')
  const [maxPrice, setMaxPrice] = useState(savedPreferences.maxPrice || '')
  const [priceRange, setPriceRange] = useState(savedPreferences.priceRange || { min: '', max: '' })
  const [mobileDrawer, setMobileDrawer] = useState(null)
  const [compareIds, setCompareIds] = useState(() => readLocalStorage(PERSONALIZATION_KEYS.comparedProducts, []))
  const [compareOpen, setCompareOpen] = useState(false)
  const [compareNotice, setCompareNotice] = useState('')
  const [viewMode, setViewMode] = useState(savedPreferences.viewMode || 'grid')
  const [favoriteIds, setFavoriteIds] = useState(() => readLocalStorage(PERSONALIZATION_KEYS.favoriteProducts, []))
  const [viewedIds] = useState(() => readLocalStorage(PERSONALIZATION_KEYS.viewedProducts, []))
  const [isLoading, setIsLoading] = useState(!horizontalFilters)
  const [visibleCount, setVisibleCount] = useState(() => getInitialVisibleCount(savedPreferences.viewMode || 'grid'))

  useEffect(() => {
    setCategory(queryCategory)
  }, [queryCategory])

  useEffect(() => {
    if (horizontalFilters) return undefined
    setIsLoading(true)
    const loadingTimer = window.setTimeout(() => setIsLoading(false), 180)
    return () => window.clearTimeout(loadingTimer)
  }, [availability, brand, category, horizontalFilters, priceRange, query, sort])

  useEffect(() => {
    writeLocalStorage(PERSONALIZATION_KEYS.shopPreferences, { brand, availability, sort, minPrice, maxPrice, priceRange, viewMode })
  }, [availability, brand, maxPrice, minPrice, priceRange, sort, viewMode])

  useEffect(() => {
    setVisibleCount(getInitialVisibleCount(viewMode))
  }, [availability, brand, category, priceRange, query, sort, viewMode])

  useEffect(() => {
    const updateVisibleCount = () => setVisibleCount(getInitialVisibleCount(viewMode))
    window.addEventListener('resize', updateVisibleCount)
    return () => window.removeEventListener('resize', updateVisibleCount)
  }, [viewMode])

  useEffect(() => {
    writeLocalStorage(PERSONALIZATION_KEYS.favoriteProducts, favoriteIds)
  }, [favoriteIds])

  useEffect(() => {
    writeLocalStorage(PERSONALIZATION_KEYS.comparedProducts, compareIds)
  }, [compareIds])

  const filteredProducts = useMemo(() => {
    const visible = catalogProducts.filter((product) => {
      const matchesCategory = category === 'all' || product.category === category
      const matchesBrand = brand === 'all' || product.brand === brand
      const matchesAvailability = availability === 'all' || getAvailability(product) === availability
      const matchesMin = !priceRange.min || product.price >= Number(priceRange.min)
      const matchesMax = !priceRange.max || product.price <= Number(priceRange.max)
      const searchableText = [
        product.name,
        product.brand,
        product.category,
        ...(product.specs || []),
        ...Object.values(product.fullSpecs || {}),
      ].join(' ').toLowerCase()
      const matchesQuery = !query || searchableText.includes(query.toLowerCase())
      return matchesCategory && matchesBrand && matchesAvailability && matchesMin && matchesMax && matchesQuery
    })

    return [...visible].sort((first, second) => {
      if (sort === 'price-low') return first.price - second.price
      if (sort === 'price-high') return second.price - first.price
      if (sort === 'name') return first.name.localeCompare(second.name)
      return 0
    })
  }, [availability, brand, category, catalogProducts, priceRange, query, sort])

  const visibleProducts = filteredProducts.slice(0, visibleCount)
  const selectedCategoryName = categories.find((item) => item.id === category)?.name
  const resultsTitle = query
    ? `Search results for “${query}”`
    : selectedCategoryName || (catalogMode === 'deals' ? 'Current deals' : 'All products')
  const brands = [...new Set(catalogProducts.map((product) => product.brand))].sort()
  const compareProducts = compareIds
    .map((id) => products.find((product) => product.id === id))
    .filter(Boolean)
  const comparisonSpecs = [...new Set(compareProducts.flatMap((product) => Object.keys(product.fullSpecs || {})))].slice(0, 8)
  const recentlyViewedProducts = viewedIds
    .map((id) => products.find((product) => product.id === id))
    .filter(Boolean)
    .slice(0, 4)
  const viewedCategories = new Set(recentlyViewedProducts.map((product) => product.category))
  const recommendedProducts = products
    .filter((product) => viewedCategories.has(product.category) && !viewedIds.includes(product.id))
    .slice(0, 4)

  const applyPrice = (event) => {
    event.preventDefault()
    setPriceRange({ min: minPrice, max: maxPrice })
    setMobileDrawer(null)
  }

  const selectCategory = (categoryId) => {
    setMobileDrawer(null)
    navigate(categoryId === 'all' ? routeBase : `${routeBase}?category=${categoryId}`)
  }

  const clearAllFilters = () => {
    setBrand('all')
    setAvailability('all')
    setMinPrice('')
    setMaxPrice('')
    setPriceRange({ min: '', max: '' })
    navigate(routeBase)
  }

  const removeSearch = () => {
    navigate(category === 'all' ? routeBase : `${routeBase}?category=${category}`)
  }

  const toggleCompare = (productId) => {
    const product = products.find((item) => item.id === productId)
    if (compareIds.includes(productId)) {
      setCompareIds((current) => current.filter((id) => id !== productId))
      return
    }
    if (compareProducts.length > 0 && compareProducts[0].category !== product.category) {
      setCompareNotice(`Choose another ${categoryName(compareProducts[0].category)} to compare.`)
      return
    }
    if (compareIds.length >= 3) return
    setCompareNotice('')
    setCompareIds((current) => [...current, productId])
  }

  const toggleFavorite = (productId) => {
    setFavoriteIds((current) => current.includes(productId)
      ? current.filter((id) => id !== productId)
      : [...current, productId])
  }

  const clearComparison = () => {
    setCompareIds([])
    setCompareOpen(false)
    setCompareNotice('')
  }

  const activeFilters = [
    query ? { label: `Search: ${query}`, onRemove: removeSearch } : null,
    category !== 'all' ? { label: selectedCategoryName, onRemove: () => selectCategory('all') } : null,
    brand !== 'all' ? { label: `Brand: ${brand}`, onRemove: () => setBrand('all') } : null,
    availability !== 'all' ? { label: availabilityLabel(availability), onRemove: () => setAvailability('all') } : null,
    priceRange.min ? { label: `Min: Ksh ${Number(priceRange.min).toLocaleString('en-KE')}`, onRemove: () => { setMinPrice(''); setPriceRange((current) => ({ ...current, min: '' })) } } : null,
    priceRange.max ? { label: `Max: Ksh ${Number(priceRange.max).toLocaleString('en-KE')}`, onRemove: () => { setMaxPrice(''); setPriceRange((current) => ({ ...current, max: '' })) } } : null,
  ].filter(Boolean)

  const activeFilterChips = activeFilters.length > 0 && (
    <div className="mb-4 flex flex-wrap items-center gap-2" aria-label="Active filters">
      {activeFilters.map((filter) => (

        <button
          key={filter.label}
          type="button"
          onClick={filter.onRemove}
          className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors accent-hover-border accent-hover-text"
          style={{ borderColor: 'var(--color-line-soft)', color: 'var(--color-text)' }}
        >
          {filter.label}
          <X className="h-3 w-3" aria-hidden="true" />
        </button>
      ))}
      <button
        type="button"
        onClick={clearAllFilters}
        className="text-xs font-semibold accent-text accent-hover-text"
      >
        Clear all
      </button>
    </div>
  )

  const filterControls = (idPrefix) => (
    <div className="mt-4 space-y-4 sm:mt-7">
      <div>
        <p className="text-[0.7rem] font-semibold sm:text-xs">Brand</p>
        <SortMenu
          id={`${idPrefix}-brand-filter`}
          value={brand}
          onChange={setBrand}
          options={[{ value: 'all', label: 'All brands' }, ...brands.map((item) => ({ value: item, label: item }))]}
        />
      </div>

      <div>
        <p className="text-[0.7rem] font-semibold sm:text-xs">Availability</p>
        <SortMenu
          id={`${idPrefix}-availability-filter`}
          value={availability}
          onChange={setAvailability}
          options={[
            { value: 'all', label: 'All products' },
            { value: 'in-stock', label: 'In stock' },
            { value: 'low-stock', label: 'Low stock' },
            { value: 'out-of-stock', label: 'Unavailable' },
          ]}
        />
      </div>
    </div>
  )

  const categoryControls = (
    <div className={horizontalFilters ? 'flex min-w-max gap-1.5 sm:gap-2' : 'mt-1.5 space-y-1 sm:mt-2'}>
      <button
        type="button"
        onClick={() => selectCategory('all')}
        className={`cursor-pointer rounded-md px-2 border border-gray-300 py-1.5 text-left text-xs accent-hover-bg hover:text-white sm:px-2.5 sm:py-2 sm:text-sm ${category === 'all' ? 'font-medium text-white border border-gray-300' : ''} ${horizontalFilters ? 'border border-gray-300' : 'w-full'}`}
        style={{
          backgroundColor: category === 'all' ? 'var(--color-signal)' : undefined,
        }}
      >
        {catalogMode === 'deals' ? 'All deals' : 'All products'} <span className="ml-2 text-[0.65rem] opacity-70 sm:ml-3 sm:text-xs">{catalogProducts.length}</span>
      </button>
      {categories.map((item) => (
        <button
          key={item.id}
          type="button"
          onClick={() => selectCategory(item.id)}
          className={`cursor-pointer rounded-md px-2 py-1.5 text-left text-xs accent-hover-bg hover:text-white sm:px-2.5 sm:py-2 sm:text-sm ${category === item.id ? 'font-medium text-white' : ''} ${horizontalFilters ? 'border border-gray-300' : 'w-full'}`}
          style={{
            backgroundColor: category === item.id ? 'var(--color-signal)' : undefined,
            borderColor: horizontalFilters ? 'var(--color-line-soft)' : undefined,
          }}
        >
          {item.name} <span className="ml-2 text-[0.65rem] opacity-70 sm:ml-3 sm:text-xs">{catalogProducts.filter((product) => product.category === item.id).length}</span>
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
    <form onSubmit={applyPrice} className="pt-3 sm:pt-5" style={{ borderColor: 'var(--color-line-soft)' }}>
      <p className="text-[0.7rem] font-semibold sm:text-xs">Price (Ksh)</p>
      <div className="mt-1.5 grid grid-cols-2 gap-1.5 sm:mt-2 sm:gap-2">
        <input
          type="number"
          min="0"
          value={minPrice}
          onChange={(event) => setMinPrice(event.target.value)}
          placeholder="Min"
          aria-label="Minimum price"
          className="w-full rounded-md border px-2 py-1.5 text-xs sm:px-2.5 sm:py-2 sm:text-sm"
          style={{ borderColor: 'var(--color-line-soft)' }}
        />
        <input
          type="number"
          min="0"
          value={maxPrice}
          onChange={(event) => setMaxPrice(event.target.value)}
          placeholder="Max"
          aria-label="Maximum price"
          className="w-full rounded-md border px-2 py-1.5 text-xs sm:px-2.5 sm:py-2 sm:text-sm"
          style={{ borderColor: 'var(--color-line-soft)' }}
        />
      </div>
      <button type="submit" className="mt-1.5 w-full rounded-md px-3 py-1.5 text-xs font-medium text-white sm:mt-2 sm:py-2 sm:text-sm" style={{ backgroundColor: 'var(--color-signal)' }}>
        Apply
      </button>
    </form>
  )

  const productCollectionClass = viewMode === 'list'
    ? 'grid gap-3'
    : 'grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-4 xl:grid-cols-4'

  return (
    <section id="shop" className="w-full px-3 py-6 sm:px-5 sm:py-14">
      {horizontalFilters ? (
        <div className="mb-4 py-2 sm:mb-8 sm:py-3" style={{ borderColor: 'var(--color-line-soft)' }}>
          <h2 className="mb-2 text-lg font-semibold sm:mb-3 sm:text-2xl" style={{ color: 'var(--color-text)' }}>
            {catalogMode === 'deals' ? 'Current deals' : 'Available Products'}
          </h2>
          <div className="overflow-x-auto pb-1">
            {categoryControls}
          </div>
        </div>
      ) : null}

      <div className={horizontalFilters ? '' : 'grid gap-4 lg:grid-cols-[220px_minmax(0,1fr)] lg:items-start lg:gap-8'}>
        {!horizontalFilters && (
          <aside className="hidden rounded-xl border border-gray-300 p-3 sm:p-4 lg:sticky lg:top-24 lg:block">
            <label className="text-[0.7rem] font-semibold sm:text-xs" htmlFor="sort-products">Sort by</label>
            {sortMenu}
            <div className="mt-4 sm:mt-7">
              <p className="text-[0.7rem] font-semibold sm:text-xs">Categories</p>
              {categoryControls}
            </div>
            {filterControls('desktop')}
            <div className="mt-4 sm:mt-7">{priceForm}</div>
          </aside>
        )}

        <div>
          {!horizontalFilters && (
            <>
              <div className="mb-3 flex items-end justify-between pb-2 sm:mb-6 sm:pb-3" style={{ borderColor: 'var(--color-line-soft)' }}>
              <div>
                <h1 className=" text-lg font-semibold sm:text-2xl">{resultsTitle}</h1>
                <p className="mt-0.5 text-xs text-gray-600 sm:mt-1 sm:text-sm">{filteredProducts.length} {catalogMode === 'deals' ? 'deals available' : 'products available'}</p>
              </div>
              <div className="hidden items-center gap-1 rounded-md border p-1 sm:flex border-gray-300" aria-label="Product view">
                <button
                  type="button"
                  onClick={() => setViewMode('grid')}
                  aria-label="Grid view"
                  aria-pressed={viewMode === 'grid'}
                  className="flex h-8 w-8 items-center justify-center"
                  style={{ backgroundColor: viewMode === 'grid' ? 'var(--)' : undefined, color: viewMode === 'grid' ? 'var(--color-signal)' : 'var(--color-text-soft)' }}
                >
                  <Grid2X2 className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('list')}
                  aria-label="List view"
                  aria-pressed={viewMode === 'list'}
                  className="flex h-8 w-8 items-center justify-center rounded"
                  style={{ backgroundColor: viewMode === 'list' ? 'var(--)' : undefined, color: viewMode === 'list' ? 'var(--color-signal)' : 'var(--color-text-soft)' }}
                >
                  <List className="h-4 w-4" />
                </button>
              </div>
              </div>
              {activeFilterChips}
            </>
          )}
          {isLoading ? (
            <ProductSkeletons viewMode={viewMode} />
          ) : filteredProducts.length > 0 ? (
            <>
              {compareProducts.length > 0 && (
                <div className="mb-4 rounded-xl border p-3 sm:p-4 border-gray-300">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="text-sm font-semibold">Compare products</p>
                      <p className="mt-0.5 text-xs text-gray-700">{compareProducts.length} of 3 products selected. Same category only.</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {compareProducts.map((product) => (
                        <div
                          key={product.id}
                          className="inline-flex items-center gap-1 rounded-full border border-gray-300 px-2.5 py-1 text-xs"

                        >
                          {product.name}
                          <button
                            type="button"
                            onClick={() => toggleCompare(product.id)}
                            aria-label={`Remove ${product.name} from comparison`}
                            className="flex h-4 w-4 items-center justify-center rounded-full accent-hover-text hover:font-bold cursor-pointer"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                      ))}
                      <button
                        type="button"
                        onClick={() => setCompareOpen(true)}
                        disabled={compareProducts.length < 2}
                        className="rounded-md px-3 py-1.5 text-xs font-semibold text-white disabled:cursor-not-allowed disabled:opacity-40 hover:transition hover:scale-105 cursor-pointer"
                        style={{ backgroundColor: 'var(--color-signal)' }}
                      >
                        Compare now
                      </button>
                      <button type="button" onClick={clearComparison} className="px-2 py-1.5 text-xs font-semibold accent-text cursor-pointer hover:text-underline">
                        Clear
                      </button>
                    </div>
                  </div>
                  {compareNotice && <p className="mt-2 text-xs accent-text">{compareNotice}</p>}
                </div>
              )}
              <div className={productCollectionClass}>
                {visibleProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    isCompared={compareIds.includes(product.id)}
                    isFavorite={favoriteIds.includes(product.id)}
                    compareDisabled={compareProducts.length > 0 && compareProducts[0].category !== product.category}
                    onToggleFavorite={toggleFavorite}
                    onToggleCompare={toggleCompare}
                    viewMode={viewMode}
                  />
                ))}
              </div>
              {visibleCount < filteredProducts.length && (
                <div className="mt-6 flex justify-center">
                  <button
                    type="button"
                    onClick={() => setVisibleCount((current) => current + getVisibleCountIncrement(viewMode))}
                    className="rounded-md border-gray-300 px-5 py-2.5 text-sm font-semibold transition-colors accent-hover-border accent-hover-text"
                  >
                    View more products
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="border-t border-gray-300 py-10 text-center sm:py-14">
              <div className="mx-auto max-w-md">
                <p className="text-lg font-semibold sm:text-xl">
                  {query ? `No products found for “${query}”` : 'No products match these filters'}
                </p>
                <p className="mt-2 text-xs leading-relaxed text-gray-600 sm:text-sm">
                  {query
                    ? 'Try a broader product name, brand, or category. The item may currently be unavailable.'
                    : 'Try removing a filter or browsing the full catalog.'}
                </p>
                <div className="mt-5 flex flex-wrap justify-center gap-2">
                  {query && (
                    <button
                      type="button"
                      onClick={removeSearch}
                      className="rounded-md px-3 py-2 text-xs font-semibold text-white sm:text-sm"
                      style={{ backgroundColor: 'var(--color-signal)' }}
                    >
                      Clear search
                    </button>
                  )}
                  {activeFilters.length > 0 && (
                    <button
                      type="button"
                      onClick={clearAllFilters}
                      className="rounded-md border px-3 py-2 text-xs font-semibold sm:text-sm"
                      style={{ borderColor: 'var(--color-line-soft)', color: 'var(--color-text)' }}
                    >
                      Clear all filters
                    </button>
                  )}
                  <Link
                    to={routeBase}
                    className="rounded-md border px-3 py-2 text-xs font-semibold sm:text-sm"
                    style={{ borderColor: 'var(--color-line-soft)', color: 'var(--color-text)' }}
                  >
                    Browse all products
                  </Link>
                </div>
              </div>
            </div>
          )}
          {horizontalFilters && (recentlyViewedProducts.length > 0 || recommendedProducts.length > 0) && (
            <PersonalizedSections
              recentlyViewedProducts={recentlyViewedProducts}
              recommendedProducts={recommendedProducts}
              favoriteIds={favoriteIds}
              onToggleFavorite={toggleFavorite}
            />
          )}
        </div>
      </div>

      <>
        {compareOpen && (
            <div className="fixed inset-0 z-90 flex items-end justify-center bg-black/35 p-0 backdrop-blur-sm no-doc-scroll sm:items-center sm:p-5" role="dialog" aria-modal="true" aria-label="Compare products">
              <div className="max-h-[90vh] w-full max-w-5xl overflow-hidden rounded-t-2xl bg-white shadow-2xl sm:rounded-2xl">
                <div className="flex items-center justify-between border-b border-gray-200 p-4 sm:p-5">
                  <div>
                    <h2 className="text-lg font-semibold sm:text-xl">Compare products</h2>
                    <p className="mt-0.5 text-xs text-gray-600">Review the selected products side by side.</p>
                  </div>
                  <button type="button" onClick={() => setCompareOpen(false)} aria-label="Close comparison" className="flex h-9 w-9 items-center justify-center rounded-full accent-hover-text cursor-pointer" >
                    <X className="h-7 w-7" />
                  </button>
                </div>
                <div className="overflow-x-auto p-4 sm:p-5">
                  <table className="w-full min-w-155 border-collapse text-left text-sm">
                    <thead>
                      <tr className="border-b border-gray-300">
                        <th className="w-32 p-2 text-xs font-semibold text-gray-800">Feature</th>
                        {compareProducts.map((product) => (
                          <th key={product.id} className="p-2 align-top">
                            {product.image && <img src={product.image} alt="" className="mb-2 h-20 w-full object-contain" />}
                            <span className="block text-xs font-semibold sm:text-sm">{product.name}</span>
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      <ComparisonRow label="Brand" products={compareProducts} renderValue={(product) => product.brand} />
                      <ComparisonRow label="Price" products={compareProducts} renderValue={(product) => formatKes(product.price)} />
                      <ComparisonRow label="Category" products={compareProducts} renderValue={(product) => categoryName(product.category)} />
                      {comparisonSpecs.map((spec) => (
                        <ComparisonRow key={spec} label={spec} products={compareProducts} renderValue={(product) => product.fullSpecs?.[spec] || '—'} />
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        {!horizontalFilters && mobileDrawer && (
            <div className="fixed inset-0 z-80 lg:hidden" role="dialog" aria-modal="true" aria-label={`${mobileDrawer === 'filters' ? 'Filter' : 'Sort'} products`}>
              <button
                type="button"
                aria-label="Close filter and sort drawer"
                onClick={() => setMobileDrawer(null)}
                className="absolute inset-0 h-full w-full bg-black/30"
              />
              <div className="absolute inset-x-0 bottom-0 max-h-[85vh] overflow-y-auto rounded-t-2xl border-t bg-white p-5 pb-8 shadow-2xl border-gray-200">
                <div className="mx-auto mb-5 h-1 w-10 rounded-full bg-gray-300" />
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-semibold">
                    {mobileDrawer === 'filters' ? 'Filter products' : 'Sort products'}
                  </h2>
                  <button
                    type="button"
                    onClick={() => setMobileDrawer(null)}
                    aria-label="Close drawer"
                    className="flex h-9 w-9 items-center justify-center rounded-full border"
                    
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                {mobileDrawer === 'sort' ? (
                  <SortMenu
                    id="sort-products-mobile"
                    value={sort}
                    onChange={(value) => { setSort(value); setMobileDrawer(null) }}
                    options={[
                      { value: 'featured', label: 'Featured' },
                      { value: 'name', label: 'Name' },
                      { value: 'price-low', label: 'Price: low to high' },
                      { value: 'price-high', label: 'Price: high to low' },
                    ]}
                  />
                ) : (
                  <>
                    <div className="mt-5">
                      <p className="text-[0.7rem] font-semibold sm:text-xs">Categories</p>
                      {categoryControls}
                    </div>
                    {filterControls('mobile')}
                    {priceForm}
                    <button
                      type="button"
                      onClick={() => setMobileDrawer(null)}
                      className="mt-5 w-full rounded-md px-3 py-2.5 text-sm font-semibold text-white"
                      style={{ backgroundColor: 'var(--color-signal)' }}
                    >
                      Show {filteredProducts.length} products
                    </button>
                  </>
                )}
              </div>
            </div>
          )}

        {!horizontalFilters && (
          <div className="fixed inset-x-0 bottom-0 z-70 border-t bg-white/95 p-2 shadow-[0_-4px_16px_rgba(0,0,0,0.08)] backdrop-blur lg:hidden" style={{ borderColor: 'var(--color-line-soft)' }}>
            <div className="mx-auto grid max-w-md grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setMobileDrawer('filters')}
                className="flex items-center justify-center gap-2 rounded-md border px-3 py-2.5 text-sm font-semibold"
                style={{ borderColor: 'var(--color-line-soft)', color: 'var(--color-text)' }}
              >
                <SlidersHorizontal className="h-4 w-4" />
                Filter{activeFilters.length > 0 ? ` (${activeFilters.length})` : ''}
              </button>
              <button
                type="button"
                onClick={() => setMobileDrawer('sort')}
                className="flex items-center justify-center rounded-md px-3 py-2.5 text-sm font-semibold text-white"
                style={{ backgroundColor: 'var(--color-signal)' }}
              >
                Sort: {sortLabel(sort)}
              </button>
            </div>
          </div>
        )}
      </>
    </section>
  )
}

function ProductSkeletons({ viewMode }) {
  const skeletonClass = viewMode === 'list'
    ? 'flex h-36 rounded-lg border border-gray-200 bg-gray-50'
    : 'h-64 rounded-lg border border-gray-200 bg-gray-50'

  return (
    <div className={viewMode === 'list' ? 'grid gap-3' : 'grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-4 xl:grid-cols-4'} aria-label="Loading products">
      {Array.from({ length: 8 }, (_, index) => (
        <div key={index} className={`${skeletonClass} animate-pulse`}>
          <div className={viewMode === 'list' ? 'h-full w-32 bg-gray-200' : 'h-28 w-full bg-gray-200 sm:h-40'} />
          <div className="flex flex-1 flex-col gap-3 p-3">
            <div className="h-3 w-1/3 rounded bg-gray-200" />
            <div className="h-4 w-4/5 rounded bg-gray-200" />
            <div className="mt-auto h-4 w-1/2 rounded bg-gray-200" />
          </div>
        </div>
      ))}
    </div>
  )
}

function PersonalizedSections({ recentlyViewedProducts, recommendedProducts, favoriteIds, onToggleFavorite }) {
  const renderProducts = (items) => (
    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
      {items.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          isFavorite={favoriteIds.includes(product.id)}
          onToggleFavorite={onToggleFavorite}
        />
      ))}
    </div>
  )

  return (
    <div className="mt-12 space-y-12 border-t border-gray-300 pt-10">
      {recentlyViewedProducts.length > 0 && (
        <section>
          <p className="text-sm font-semibold uppercase tracking-wide accent-text">Pick up where you left off</p>
          <h2 className="mt-1  text-2xl font-semibold">Recently viewed</h2>
          <div className="mt-5">{renderProducts(recentlyViewedProducts)}</div>
        </section>
      )}
      {recommendedProducts.length > 0 && (
        <section>
          <p className="text-sm font-semibold uppercase tracking-wide accent-text">Based on your browsing</p>
          <h2 className="mt-1 text-2xl font-semibold">Recommended for you</h2>
          <div className="mt-5">{renderProducts(recommendedProducts)}</div>
        </section>
      )}
    </div>
  )
}

function getInitialVisibleCount(viewMode) {
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 640
  if (viewMode === 'list') return isMobile ? 3 : 6
  return isMobile ? 4 : 8
}

function getVisibleCountIncrement(viewMode) {
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 640
  if (viewMode === 'list') return isMobile ? 3 : 6
  return isMobile ? 4 : 8
}

function getAvailability(product) {
  return product.availability || 'in-stock'
}

function availabilityLabel(value) {
  return {
    'in-stock': 'In stock',
    'low-stock': 'Low stock',
    'out-of-stock': 'Unavailable',
  }[value] || value
}

function sortLabel(value) {
  return {
    featured: 'Featured',
    name: 'Name',
    'price-low': 'Price',
    'price-high': 'Price',
  }[value] || 'Sort'
}

function categoryName(categoryId) {
  return categories.find((category) => category.id === categoryId)?.name || categoryId
}

function ComparisonRow({ label, products: comparedProducts, renderValue }) {
  return (
    <tr className="border-b border-gray-200" >
      <th className="p-2 align-top text-xs font-semibold text-gray-500">{label}</th>
      {comparedProducts.map((product) => (
        <td key={product.id} className="p-2 align-top text-xs sm:text-sm">{renderValue(product)}</td>
      ))}
    </tr>
  )
}