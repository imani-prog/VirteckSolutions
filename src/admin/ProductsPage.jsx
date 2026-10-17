import { useEffect, useMemo, useState } from 'react'
import {
  Pencil,
  Trash2,
  Plus,
  Search,
  ChevronUp,
  ChevronDown,
  Package,
  AlertTriangle,
  XCircle,
  Filter,
  Download,
  Wallet,
  BadgeDollarSign,
  ClipboardList,
  Eye,
  X,
  ZoomIn,
  ZoomOut,
  RotateCcw,
} from 'lucide-react'
import { getProducts, saveProducts, getCategories } from './adminStore'
import ProductForm from './ProductForm'
import { formatKes } from '../config'
import Pagination, { usePagination } from '../admin/Pagination'
import { getFallbackStock, getStockStatus } from './stock'
import { useStatus } from '../components/status/StatusContext'
import ConfirmDialog from '../components/ConfirmDialog'
import SharedProductDetailsModal from './ProductDetailsModal'

const STOCK_FILTERS = [
  { id: 'all', label: 'All stock' },
  { id: 'in', label: 'In stock' },
  { id: 'low', label: 'Low stock' },
  { id: 'out', label: 'Out of stock' },
]

const STATUS_FILTERS = [
  { id: 'all', label: 'All visibility' },
  { id: 'active', label: 'Active' },
  { id: 'draft', label: 'Draft' },
  { id: 'archived', label: 'Archived' },
  { id: 'hidden', label: 'Hidden' },
]

const STATUS_LABELS = {
  active: 'Active',
  draft: 'Draft',
  archived: 'Archived',
  hidden: 'Hidden',
}

function formatCompactKes(value) {
  if (value >= 1000000) return `KSh ${(value / 1000000).toFixed(1)}M`
  if (value >= 1000) return `KSh ${(value / 1000).toFixed(1)}K`
  return formatKes(value)
}

function isRecentlyAdded(product) {
  if (!product.createdAt) return false
  const createdAt = new Date(product.createdAt).getTime()
  return Number.isFinite(createdAt) && Date.now() - createdAt <= 30 * 24 * 60 * 60 * 1000
}

function timestampFor(product, field) {
  const timestamp = new Date(product[field] || 0).getTime()
  return Number.isFinite(timestamp) ? timestamp : 0
}

function formatUpdatedDate(product) {
  const timestamp = timestampFor(product, 'updatedAt')
  if (!timestamp) return 'Unknown'

  const date = new Date(timestamp)
  const pad = (value) => String(value).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
}

function StockBadge({ stock }) {
  const status = getStockStatus(stock)

  if (status === null) {
    return <span className="text-xs text-gray-500">—</span>
  }

  const styles = {
    in: 'text-green-700',
    low: 'text-orange-700',
    out: 'text-red-700',
  }

  const labels = {
    in: `${stock} in stock`,
    low: `${stock} left`,
    out: 'Out of stock',
  }

  return (
    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium ${styles[status]}`}>
      {labels[status]}
    </span>
  )
}

function ProductDetailsModal({ product, categories, onClose }) {
  const [zoom, setZoom] = useState(1)
  const category = categories.find((item) => (typeof item === 'string' ? item : item.id) === product.category)
  const categoryName = typeof category === 'string' ? category : category?.name || product.category || '—'
  const image = product.image || product.images?.[0] || product.thumbnail
  const specifications = Object.entries(product.fullSpecs || {})
  const displayedSpecs = specifications.length
    ? specifications
    : (product.specs || []).map((spec) => ['Specification', spec])

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  return (
    <div
      className="fixed inset-0 z-100 flex items-center justify-center bg-black/55 p-3 backdrop-blur-sm sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={`Details for ${product.name}`}
    >
      <div className="flex max-h-[94vh] w-full max-w-5xl flex-col overflow-hidden rounded-xl bg-white shadow-2xl">
        <div className="flex shrink-0 items-center justify-between border-b border-gray-200 px-4 py-3 sm:px-5">
          <div className="min-w-0">
            <p className="text-xs font-medium text-gray-500">Product details</p>
            <h2 className="truncate text-base font-semibold sm:text-lg" style={{ color: 'var(--color-text)' }}>
              {product.name}
            </h2>
          </div>
          <button type="button" onClick={onClose} className="rounded-md p-1.5 text-gray-500 hover:bg-gray-100" aria-label="Close details">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="grid min-h-0 overflow-y-auto lg:grid-cols-[minmax(0,1.05fr)_minmax(320px,0.95fr)]">
          <div className="border-b border-gray-200 p-4 sm:p-6 lg:border-b-0 lg:border-r">
            <div className="flex h-72 items-center justify-center overflow-auto rounded-lg border border-gray-200 bg-gray-50 sm:h-112">
              {image ? (
                <img src={image} alt={product.name} className="max-h-full max-w-full object-contain transition-transform duration-200" style={{ transform: `scale(${zoom})` }} />
              ) : (
                <Package className="h-20 w-20 text-gray-300" />
              )}
            </div>
            <div className="mt-3 flex items-center justify-center gap-2">
              <button type="button" onClick={() => setZoom((value) => Math.max(1, value - 0.25))} disabled={zoom <= 1} className="rounded-md border border-gray-200 p-2 text-gray-600 hover:border-orange-500 disabled:opacity-40" aria-label="Zoom out"><ZoomOut className="h-4 w-4" /></button>
              <span className="min-w-14 text-center text-xs text-gray-500">{Math.round(zoom * 100)}%</span>
              <button type="button" onClick={() => setZoom((value) => Math.min(3, value + 0.25))} disabled={zoom >= 3} className="rounded-md border border-gray-200 p-2 text-gray-600 hover:border-orange-500 disabled:opacity-40" aria-label="Zoom in"><ZoomIn className="h-4 w-4" /></button>
              <button type="button" onClick={() => setZoom(1)} disabled={zoom === 1} className="inline-flex items-center gap-1 rounded-md border border-gray-200 px-2 py-2 text-xs text-gray-600 hover:border-orange-500 disabled:opacity-40"><RotateCcw className="h-3.5 w-3.5" />Reset</button>
            </div>
          </div>

          <div className="space-y-5 p-4 sm:p-6">
            <div>
              <p className="text-xs font-medium text-gray-500">{product.brand || '—'} · {categoryName}</p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <span className="text-xl font-bold text-orange-600">{formatKes(product.price)}</span>
                {product.oldPrice && <span className="text-sm text-gray-500 line-through">{formatKes(product.oldPrice)}</span>}
                {product.badge && <span className="rounded-full bg-orange-50 px-2 py-0.5 text-xs font-medium text-orange-700">{product.badge}</span>}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-md border border-gray-200 p-2.5"><p className="text-[10px] uppercase text-gray-500">Stock</p><StockBadge stock={getFallbackStock(product)} /></div>
              <div className="rounded-md border border-gray-200 p-2.5"><p className="text-[10px] uppercase text-gray-500">Status</p><p className="mt-1 text-xs font-medium text-gray-700">{STATUS_LABELS[product.status || 'active']}</p></div>
            </div>
            {product.specs?.length > 0 && <div><h3 className="text-xs font-semibold uppercase tracking-wide text-gray-500">Highlights</h3><ul className="mt-2 list-inside list-disc space-y-1 text-sm text-gray-700">{product.specs.map((spec) => <li key={spec}>{spec}</li>)}</ul></div>}
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wide text-gray-500">Specifications</h3>
              {displayedSpecs.length ? <dl className="mt-2 divide-y divide-gray-100 border-y border-gray-100">{displayedSpecs.map(([label, value], index) => <div key={`${label}-${index}`} className="grid grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] gap-3 py-2 text-xs"><dt className="font-medium text-gray-500">{label}</dt><dd className="text-gray-700">{value}</dd></div>)}</dl> : <p className="mt-2 text-sm text-gray-500">No specifications added.</p>}
            </div>
            <div className="space-y-1 border-t border-gray-100 pt-3 text-[11px] text-gray-500">
              <p>Added: {formatUpdatedDate({ updatedAt: product.createdAt })}</p>
              <p>Last updated: {formatUpdatedDate(product)}</p>
              <p>Stock updated: {formatUpdatedDate({ updatedAt: product.stockUpdatedAt })}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function StatCard({ icon: Icon, label, value, detail, tone = 'default' }) {
  const tones = {
    default: { bg: '', text: 'text-orange-600' },
    warning: { bg: '', text: 'text-orange-600' },
    danger: { bg: '', text: 'text-orange-600' },
  }
  const t = tones[tone]

  return (
    <div className="flex min-w-0 items-start gap-3 border border-gray-200 px-3 py-2.5">
      <span className={`flex h-8 w-8 shrink-0 items-center justify-center ${t.bg} ${t.text}`}>
        <Icon className="h-4 w-4" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-lg font-semibold leading-tight" style={{ color: 'var(--color-text)' }}>
          {value}
        </p>
        <p className="mt-0.5 text-xs font-medium leading-tight text-gray-600">{label}</p>
        <p className="mt-1 text-[11px] leading-tight text-gray-400">{detail}</p>
      </div>
    </div>
  )
}

export default function ProductsPage() {
  const { showSuccess, showError } = useStatus()
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [editing, setEditing] = useState(null) // null | 'new' | product
  const [viewProduct, setViewProduct] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [undoState, setUndoState] = useState(null)
  const [selectedIds, setSelectedIds] = useState([])
  const [bulkCategory, setBulkCategory] = useState('')
  const [bulkStock, setBulkStock] = useState('')
  const [bulkBadge, setBulkBadge] = useState('')
  const [bulkStatus, setBulkStatus] = useState('')

  const [query, setQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [stockFilter, setStockFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [moreFiltersOpen, setMoreFiltersOpen] = useState(false)
  const [brandFilter, setBrandFilter] = useState('all')
  const [badgeFilter, setBadgeFilter] = useState('all')
  const [priceMin, setPriceMin] = useState('')
  const [priceMax, setPriceMax] = useState('')
  const [completenessFilter, setCompletenessFilter] = useState('all')
  const [recentFilter, setRecentFilter] = useState('all')
  const [sort, setSort] = useState({ key: 'name', direction: 'asc' })

  useEffect(() => {
    setProducts(getProducts())
    setCategories(getCategories())
  }, [])

  useEffect(() => {
    if (!undoState) return undefined
    const timer = setTimeout(() => setUndoState(null), 5000)
    return () => clearTimeout(timer)
  }, [undoState])

  const persist = (list) => {
    setProducts(list)
    saveProducts(list)
  }

  const handleSave = (product) => {
    const exists = products.some((p) => p.id === product.id)
    const now = new Date().toISOString()
    const productWithDates = {
      ...product,
      createdAt: product.createdAt || now,
      updatedAt: now,
      stockUpdatedAt: product.stockUpdatedAt || now,
    }
    persist(exists ? products.map((p) => (p.id === product.id ? productWithDates : p)) : [productWithDates, ...products])
    setEditing(null)
  }

  const handleDelete = (id) => {
    const product = products.find((item) => item.id === id)
    if (product) setDeleteTarget({ type: 'single', products: [product] })
  }

  const handleBulkUpdate = (field, value) => {
    if (!selectedIds.length || value === '') return
    if (field === 'stock' && (!Number.isInteger(Number(value)) || Number(value) < 0)) {
      showError('Stock quantity must be a non-negative whole number')
      return
    }

    const updatedProducts = products.map((product) => {
      if (!selectedIds.includes(product.id)) return product
      return {
        ...product,
        updatedAt: new Date().toISOString(),
        ...(field === 'stock' ? { stockUpdatedAt: new Date().toISOString() } : {}),
        [field]: field === 'stock' ? Number(value) : field === 'badge' && value === '__none' ? undefined : value,
      }
    })

    persist(updatedProducts)
    showSuccess(`Updated ${selectedIds.length} product${selectedIds.length === 1 ? '' : 's'}`)
    if (field === 'category') setBulkCategory('')
    if (field === 'stock') setBulkStock('')
    if (field === 'badge') setBulkBadge('')
    if (field === 'status') setBulkStatus('')
  }

  const handleBulkDelete = () => {
    const productsToDelete = products.filter((product) => selectedIds.includes(product.id))
    if (productsToDelete.length) setDeleteTarget({ type: 'bulk', products: productsToDelete })
  }

  const confirmDelete = () => {
    if (!deleteTarget) return
    const deletedIds = new Set(deleteTarget.products.map((product) => product.id))
    persist(products.filter((product) => !deletedIds.has(product.id)))
    setSelectedIds((current) => current.filter((id) => !deletedIds.has(id)))
    setUndoState({ deletedProducts: deleteTarget.products })
    showSuccess(`Deleted ${deleteTarget.products.length} product${deleteTarget.products.length === 1 ? '' : 's'}`)
    setDeleteTarget(null)
  }

  const undoDelete = () => {
    if (!undoState) return
    const restoredIds = new Set(undoState.deletedProducts.map((product) => product.id))
    persist([
      ...undoState.deletedProducts,
      ...products.filter((product) => !restoredIds.has(product.id)),
    ])
    setUndoState(null)
    showSuccess('Product deletion undone')
  }

  const handleExport = () => {
    const productsToExport = selectedIds.length
      ? products.filter((product) => selectedIds.includes(product.id))
      : filteredProducts
    if (!productsToExport.length) {
      showError('There are no products to export')
      return
    }

    const escapeCsv = (value) => `"${String(value ?? '').replaceAll('"', '""')}"`
    const categoryName = (categoryId) => {
      const category = categories.find((item) => (typeof item === 'string' ? item : item.id) === categoryId)
      return typeof category === 'string' ? category : category?.name || categoryId
    }
    const rows = [
      ['Product name', 'Brand', 'Category', 'Price', 'Stock', 'Status', 'Badge'],
      ...productsToExport.map((product) => [
        product.name,
        product.brand,
        categoryName(product.category),
        product.price,
        getFallbackStock(product),
        STATUS_LABELS[product.status || 'active'],
        product.badge || '',
      ]),
    ]
    const csv = `\uFEFF${rows.map((row) => row.map(escapeCsv).join(',')).join('\n')}`
    const link = document.createElement('a')
    link.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }))
    link.download = `products-${new Date().toISOString().slice(0, 10)}.csv`
    link.click()
    URL.revokeObjectURL(link.href)
    showSuccess(`Exported ${productsToExport.length} product${productsToExport.length === 1 ? '' : 's'}`)
  }

  /* ------------------------------------------------------------
   * Stats
   * ------------------------------------------------------------ */
  const stats = useMemo(() => {
    let low = 0
    let out = 0
    let inStock = 0
    let units = 0
    let inventoryValue = 0
    let totalPrice = 0
    let atRiskValue = 0

    products.forEach((p) => {
      const stock = getFallbackStock(p)
      const status = getStockStatus(stock)
      const price = Number(p.price) || 0
      units += stock
      totalPrice += price
      inventoryValue += price * stock
      if (status === 'in') inStock += 1
      if (status === 'low') low += 1
      if (status === 'out') {
        out += 1
        atRiskValue += price
      }
    })

    return {
      total: products.length,
      categories: categories.length,
      inStock,
      units,
      inventoryValue,
      averagePrice: products.length ? totalPrice / products.length : 0,
      restocking: low + out,
      atRiskValue,
      low,
      out,
    }
  }, [products, categories])

  /* ------------------------------------------------------------
   * Filtering + sorting
   * ------------------------------------------------------------ */
  const filteredProducts = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()

    let list = products.filter((p) => {
      if (categoryFilter !== 'all' && p.category !== categoryFilter) return false
      if (statusFilter !== 'all' && (p.status || 'active') !== statusFilter) return false
      if (brandFilter !== 'all' && p.brand !== brandFilter) return false
      if (badgeFilter !== 'all' && (p.badge || 'none') !== badgeFilter) return false
      if (priceMin !== '' && Number(p.price) < Number(priceMin)) return false
      if (priceMax !== '' && Number(p.price) > Number(priceMax)) return false
      if (completenessFilter === 'missing-image' && p.image) return false
      if (
        completenessFilter === 'missing-specs' &&
        (p.specs?.length || Object.keys(p.fullSpecs || {}).length)
      ) return false
      if (recentFilter === 'recent' && !isRecentlyAdded(p)) return false

      if (stockFilter !== 'all') {
        const status = getStockStatus(getFallbackStock(p))
        if (stockFilter !== status) return false
      }

      if (!normalizedQuery) return true

      const haystack = [p.name, p.brand, p.category, p.badge].filter(Boolean).join(' ').toLowerCase()
      return haystack.includes(normalizedQuery)
    })

    list = [...list].sort((a, b) => {
      let aVal
      let bVal

      if (sort.key === 'price') {
        aVal = a.price ?? 0
        bVal = b.price ?? 0
      } else if (sort.key === 'stock') {
        aVal = getFallbackStock(a)
        bVal = getFallbackStock(b)
      } else if (sort.key === 'createdAt' || sort.key === 'updatedAt' || sort.key === 'stockUpdatedAt') {
        aVal = timestampFor(a, sort.key)
        bVal = timestampFor(b, sort.key)
      } else {
        aVal = String(a[sort.key] || '').toLowerCase()
        bVal = String(b[sort.key] || '').toLowerCase()
      }

      if (aVal < bVal) return sort.direction === 'asc' ? -1 : 1
      if (aVal > bVal) return sort.direction === 'asc' ? 1 : -1
      return 0
    })

    return list
  }, [
    products,
    query,
    categoryFilter,
    stockFilter,
    statusFilter,
    brandFilter,
    badgeFilter,
    priceMin,
    priceMax,
    completenessFilter,
    recentFilter,
    sort,
  ])

  const toggleSort = (key) => {
    setSort((current) =>
      current.key === key
        ? { key, direction: current.direction === 'asc' ? 'desc' : 'asc' }
        : { key, direction: 'asc' },
    )
  }

  const SortHeader = ({ label, sortKey, align = 'left' }) => (
    <th
      className={`cursor-pointer select-none px-3 py-2.5 font-semibold text-gray-500 ${
        align === 'right' ? 'text-right' : 'text-left'
      }`}
      onClick={() => toggleSort(sortKey)}
    >
      <span className={`inline-flex items-center gap-1 ${align === 'right' ? 'flex-row-reverse' : ''}`}>
        {label}
        {sort.key === sortKey &&
          (sort.direction === 'asc' ? (
            <ChevronUp className="h-3 w-3" />
          ) : (
            <ChevronDown className="h-3 w-3" />
          ))}
      </span>
    </th>
  )

  const hasActiveFilters =
    query.trim() ||
    categoryFilter !== 'all' ||
    stockFilter !== 'all' ||
    statusFilter !== 'all' ||
    brandFilter !== 'all' ||
    badgeFilter !== 'all' ||
    priceMin !== '' ||
    priceMax !== '' ||
    completenessFilter !== 'all' ||
    recentFilter !== 'all'

  const clearFilters = () => {
    setQuery('')
    setCategoryFilter('all')
    setStockFilter('all')
    setStatusFilter('all')
    setBrandFilter('all')
    setBadgeFilter('all')
    setPriceMin('')
    setPriceMax('')
    setCompletenessFilter('all')
    setRecentFilter('all')
  }

  const pagination = usePagination(filteredProducts, 10)
  const brands = useMemo(
    () => [...new Set(products.map((product) => product.brand).filter(Boolean))].sort(),
    [products],
  )
  const visibleIds = pagination.pageItems.map((product) => product.id)
  const allVisibleSelected = visibleIds.length > 0 && visibleIds.every((id) => selectedIds.includes(id))

  const toggleSelection = (id) => {
    setSelectedIds((current) =>
      current.includes(id) ? current.filter((selectedId) => selectedId !== id) : [...current, id],
    )
  }

  const toggleVisibleSelection = () => {
    setSelectedIds((current) =>
      allVisibleSelected
        ? current.filter((id) => !visibleIds.includes(id))
        : [...new Set([...current, ...visibleIds])],
    )
  }

  return (
    <div>
      {/* Header */}
      <div className="">
        <div>
          <h1 className="text-xl font-semibold sm:text-2xl">
            Products
          </h1>
         
        </div>


      </div>

      {/* Stat cards */}
      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-8">
        <StatCard
          icon={Package}
          label="products"
          value={stats.total}
          detail={`${stats.units} total units in inventory`}
        />
        <StatCard
          icon={Wallet}
          label="inventory value"
          value={formatCompactKes(stats.inventoryValue)}
          detail="Estimated retail value"
        />
        <StatCard
          icon={BadgeDollarSign}
          label="average price"
          value={formatCompactKes(stats.averagePrice)}
          detail="Per product"
        />
        <StatCard
          icon={Filter}
          label="categories"
          value={stats.categories}
          detail={`${stats.inStock} products comfortably stocked`}
        />
        <StatCard
          icon={AlertTriangle}
          label="low stock"
          value={stats.low}
          detail="5 or fewer units remaining"
          tone="warning"
        />
        <StatCard
          icon={XCircle}
          label="out of stock"
          value={stats.out}
          detail={stats.out ? 'Requires immediate restocking' : 'All products have stock'}
          tone="danger"
        />
        <StatCard
          icon={ClipboardList}
          label="restocking"
          value={stats.restocking}
          detail="Low or out of stock"
          tone="warning"
        />
        <StatCard
          icon={XCircle}
          label="at-risk value"
          value={formatCompactKes(stats.atRiskValue)}
          detail="Potential sales value"
          tone="danger"
        />

      </div>

      {/* Filters */}
      <div className="mt-5">
        {/* Mobile layout */}
        <div className="flex flex-col gap-2 sm:hidden">
          {/* Search full width */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gray-400" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search products..."
              className="h-9 w-full rounded-md border border-gray-200 bg-transparent pl-8 pr-3 text-xs outline-none transition-colors focus:border-orange-500"
              style={{ color: 'var(--color-text)' }}
            />
          </div>

          {/* Dropdowns side by side */}
          <div className="grid grid-cols-2 gap-2">
            <select
              value={categoryFilter}
              onChange={(event) => setCategoryFilter(event.target.value)}
              className="h-9 w-full rounded-md border border-gray-200 bg-transparent px-2.5 text-xs capitalize outline-none focus:border-orange-500"
              style={{ color: 'var(--color-text)' }}
            >
              <option value="all">All categories</option>
              {categories.map((category) => {
                const name = typeof category === 'string' ? category : category.name
                const value = typeof category === 'string' ? category : category.id || category.name
                return (
                  <option key={value} value={value} className="capitalize">
                    {name}
                  </option>
                )
              })}
            </select>

            <select
              value={stockFilter}
              onChange={(event) => setStockFilter(event.target.value)}
              className="h-9 w-full rounded-md border border-gray-200 bg-transparent px-2.5 text-xs outline-none focus:border-orange-500"
              style={{ color: 'var(--color-text)' }}
            >
              {STOCK_FILTERS.map((filter) => (
                <option key={filter.id} value={filter.id}>
                  {filter.label}
                </option>
              ))}
            </select>
            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              className="h-9 w-full rounded-md border border-gray-200 bg-transparent px-2.5 text-xs outline-none focus:border-orange-500"
              style={{ color: 'var(--color-text)' }}
            >
              {STATUS_FILTERS.map((filter) => (
                <option key={filter.id} value={filter.id}>{filter.label}</option>
              ))}
            </select>
          </div>

          {/* Actions row */}
          <div className="flex items-center justify-between gap-2">
            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="text-xs font-medium text-orange-600 hover:underline"
              >
                Clear filters
              </button>
            )}

            <button
              type="button"
              onClick={() => setEditing('new')}
              className="flex w-full items-center justify-center gap-1.5 rounded-md px-3 py-2 text-sm font-medium text-white transition-opacity hover:opacity-90"
              style={{ backgroundColor: 'var(--color-signal)' }}
            >
              <Plus className="h-4 w-4" />
              Add product
            </button>
            <button
              type="button"
              onClick={handleExport}
              className="flex w-full items-center justify-center gap-1.5 rounded-md border border-gray-200 px-3 py-2 text-sm font-medium text-gray-700 hover:border-orange-500 hover:text-orange-600"
            >
              <Download className="h-4 w-4" />
              Export CSV
            </button>
          </div>
        </div>

        {/* Desktop layout */}
        <div className="hidden sm:flex sm:items-center sm:justify-end sm:gap-2.5">
          <div className="relative sm:max-w-xs">
            <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gray-400" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search products..."
              className="h-9 w-full rounded-md border border-gray-200 bg-transparent pl-8 pr-3 text-xs outline-none transition-colors focus:border-orange-500"
              style={{ color: 'var(--color-text)' }}
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(event) => setCategoryFilter(event.target.value)}
            className="h-9 rounded-md border border-gray-200 bg-transparent px-2.5 text-xs capitalize outline-none focus:border-orange-500"
            style={{ color: 'var(--color-text)' }}
          >
            <option value="all">All categories</option>
            {categories.map((category) => {
              const name = typeof category === 'string' ? category : category.name
              const value = typeof category === 'string' ? category : category.id || category.name
              return (
                <option key={value} value={value} className="capitalize">
                  {name}
                </option>
              )
            })}
          </select>

          <select
            value={stockFilter}
            onChange={(event) => setStockFilter(event.target.value)}
            className="h-9 rounded-md border border-gray-200 bg-transparent px-2.5 text-xs outline-none focus:border-orange-500"
            style={{ color: 'var(--color-text)' }}
          >
            {STOCK_FILTERS.map((filter) => (
              <option key={filter.id} value={filter.id}>
                {filter.label}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            className="h-9 rounded-md border border-gray-200 bg-transparent px-2.5 text-xs outline-none focus:border-orange-500"
            style={{ color: 'var(--color-text)' }}
          >
            {STATUS_FILTERS.map((filter) => (
              <option key={filter.id} value={filter.id}>{filter.label}</option>
            ))}
          </select>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="whitespace-nowrap text-xs font-medium text-orange-600 hover:underline"
            >
              Clear filters
            </button>
          )}

          <button
            type="button"
            onClick={handleExport}
            className="flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md border border-gray-200 px-3 py-2 text-sm font-medium text-gray-700 hover:border-orange-500 hover:text-orange-600 cursor-pointer"
          >
            <Download className="h-4 w-4" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={() => setEditing('new')}
            className="flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md px-3 py-2 text-sm font-medium text-white transition-opacity hover:opacity-90 cursor-pointer"
            style={{ backgroundColor: 'var(--color-signal)' }}
          >
            <Plus className="h-4 w-4" />
            Add product
          </button>
        </div>
      </div>

      <div className="mt-3">
        <button
          type="button"
          onClick={() => setMoreFiltersOpen((open) => !open)}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-orange-600 hover:text-orange-700"
          aria-expanded={moreFiltersOpen}
        >
          <Filter className="h-3.5 w-3.5" />
          {moreFiltersOpen ? 'Hide more filters' : 'More filters'}
          {hasActiveFilters && <span className="rounded-full  px-1.5 py-0.5 text-[10px]">Active</span>}
        </button>

        {moreFiltersOpen && (
          <div className="mt-2 grid grid-cols-1 gap-2  p-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
            <select
              value={brandFilter}
              onChange={(event) => setBrandFilter(event.target.value)}
              className="h-9 rounded-md border border-gray-200 bg-transparent px-2.5 text-xs outline-none focus:border-orange-500"
              aria-label="Filter by brand"
            >
              <option value="all">All brands</option>
              {brands.map((brand) => <option key={brand} value={brand}>{brand}</option>)}
            </select>

            <select
              value={badgeFilter}
              onChange={(event) => setBadgeFilter(event.target.value)}
              className="h-9 rounded-md border border-gray-200 bg-transparent px-2.5 text-xs outline-none focus:border-orange-500"
              aria-label="Filter by badge"
            >
              <option value="all">All badges</option>
              <option value="Deal">Deal</option>
              <option value="New">New</option>
              <option value="none">No badge</option>
            </select>

            <div className="flex items-center gap-1.5">
              <input
                type="number"
                min="0"
                value={priceMin}
                onChange={(event) => setPriceMin(event.target.value)}
                placeholder="Min price"
                aria-label="Minimum price"
                className="h-9 min-w-0 w-full rounded-md border border-gray-200 bg-transparent px-2.5 text-xs outline-none focus:border-orange-500"
              />
              <span className="text-xs text-gray-400">to</span>
              <input
                type="number"
                min="0"
                value={priceMax}
                onChange={(event) => setPriceMax(event.target.value)}
                placeholder="Max price"
                aria-label="Maximum price"
                className="h-9 min-w-0 w-full rounded-md border border-gray-200 bg-transparent px-2.5 text-xs outline-none focus:border-orange-500"
              />
            </div>

            <select
              value={completenessFilter}
              onChange={(event) => setCompletenessFilter(event.target.value)}
              className="h-9 rounded-md border border-gray-200 bg-transparent px-2.5 text-xs outline-none focus:border-orange-500"
              aria-label="Filter by product completeness"
            >
              <option value="all">All content</option>
              <option value="missing-image">Missing image</option>
              <option value="missing-specs">Missing specifications</option>
            </select>

            <select
              value={recentFilter}
              onChange={(event) => setRecentFilter(event.target.value)}
              className="h-9 rounded-md border border-gray-200 bg-transparent px-2.5 text-xs outline-none focus:border-orange-500"
              aria-label="Filter by date added"
            >
              <option value="all">Any date added</option>
              <option value="recent">Added in the last 30 days</option>
            </select>

            <select
              value={sort.key}
              onChange={(event) => setSort({ key: event.target.value, direction: 'desc' })}
              className="h-9 rounded-md border border-gray-200 bg-transparent px-2.5 text-xs outline-none focus:border-orange-500"
              aria-label="Sort products by"
            >
              <option value="name">Sort by name</option>
              <option value="createdAt">Date added</option>
              <option value="updatedAt">Last updated</option>
              <option value="stockUpdatedAt">Stock updated</option>
              <option value="price">Price</option>
              <option value="stock">Stock quantity</option>
            </select>

            <button
              type="button"
              onClick={clearFilters}
              className="h-9 rounded-md border border-gray-200 px-2.5 text-xs font-medium text-gray-600 hover:border-orange-500 hover:text-orange-600"
            >
              Reset all filters
            </button>
          </div>
        )}
      </div>

      {undoState && (
        <div className="mt-3 flex items-center justify-between gap-3 border border-green-200 bg-green-50 px-3 py-2 text-xs text-green-800">
          <span>Products deleted successfully.</span>
          <button
            type="button"
            onClick={undoDelete}
            className="font-semibold text-green-700 underline hover:text-green-900"
          >
            Undo
          </button>
        </div>
      )}

      {selectedIds.length > 0 && (
        <div className="mt-4 flex flex-wrap items-center gap-2 border border-gray-200 px-3 py-2">
          <span className="mr-1 text-xs font-bold ">
            {selectedIds.length} selected
          </span>
          <select
            value={bulkCategory}
            onChange={(event) => {
              setBulkCategory(event.target.value)
              handleBulkUpdate('category', event.target.value)
            }}
            className="h-8 rounded-md border border-gray-200 bg-white px-2 text-xs outline-none focus:border-orange-500"
          >
            <option value="">Change category</option>
            {categories.map((category) => {
              const name = typeof category === 'string' ? category : category.name
              const value = typeof category === 'string' ? category : category.id || category.name
              return (
                <option key={value} value={value}>
                  {name}
                </option>
              )
            })}
          </select>

          <div className="flex items-center gap-1">
            <input
              type="number"
              min="0"
              step="1"
              value={bulkStock}
              onChange={(event) => setBulkStock(event.target.value)}
              placeholder="Stock"
              aria-label="New stock quantity"
              className="h-8 w-20 rounded-md border border-gray-200 bg-white px-2 text-xs outline-none focus:border-orange-500"
            />
            <button
              type="button"
              onClick={() => handleBulkUpdate('stock', bulkStock)}
              disabled={bulkStock === ''}
              className="h-8 rounded-md border border-gray-200 bg-white px-2 text-xs font-medium text-gray-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Set stock
            </button>
          </div>

          <select
            value={bulkBadge}
            onChange={(event) => {
              setBulkBadge(event.target.value)
              handleBulkUpdate('badge', event.target.value)
            }}
            className="h-8 rounded-md border border-gray-200 bg-white px-2 text-xs outline-none focus:border-orange-500"
          >
            <option value="">Apply/remove badge</option>
            <option value="Deal">Deal</option>
            <option value="New">New</option>
            <option value="__none">Remove badge</option>
          </select>

          <select
            value={bulkStatus}
            onChange={(event) => {
              setBulkStatus(event.target.value)
              handleBulkUpdate('status', event.target.value)
            }}
            className="h-8 rounded-md border border-gray-200 bg-white px-2 text-xs outline-none focus:border-orange-500"
          >
            <option value="">Set visibility</option>
            {STATUS_FILTERS.filter((filter) => filter.id !== 'all').map((filter) => (
              <option key={filter.id} value={filter.id}>{filter.label}</option>
            ))}
          </select>

          <button
            type="button"
            onClick={handleExport}
            className="inline-flex h-8 items-center gap-1.5 rounded-md border border-gray-200 bg-white px-2.5 text-xs font-medium text-gray-700 cursor-pointer hover:text-orange-600"
          >
            <Download className="h-3.5 w-3.5" />
            Export selected
          </button>
          <button
            type="button"
            onClick={handleBulkDelete}
            className="inline-flex h-8 items-center gap-1.5 rounded-md border border-red-200 bg-white px-2.5 text-xs font-medium text-red-600 cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Delete
          </button>
          <button
            type="button"
            onClick={() => setSelectedIds([])}
            className="ml-auto text-xs font-medium hover:text-orange-700 hover:underline cursor-pointer"
          >
            Clear selection
          </button>
        </div>
      )}

      {/* Table */}
      <div className="mt-4 overflow-x-auto border border-gray-200">
        <table className="w-full min-w-160 table-fixed text-left text-xs">
          <colgroup>
            <col className="w-[4%]" />
            <col className="w-[18%]" />
            <col className="w-[14%]" />
            <col className="w-[14%]" />
            <col className="w-[13%]" />
            <col className="w-[13%]" />
            <col className="w-[11%]" />
            <col className="w-[13%]" />
            <col className="w-[13%]" />
            <col className="w-[12%]" />
          </colgroup>
          <thead>
            <tr className="border-b border-gray-200" style={{ backgroundColor: 'var(--color-gray-100)' }}>
              <th className="px-3 py-2.5">
                <input
                  type="checkbox"
                  checked={allVisibleSelected}
                  onChange={toggleVisibleSelection}
                  aria-label="Select visible products"
                  className="accent-orange-600"
                />
              </th>
              <SortHeader label="Product" sortKey="name" />
              <SortHeader label="Brand" sortKey="brand" />
              <SortHeader label="Category" sortKey="category" />
              <SortHeader label="Price" sortKey="price" align="right" />
              <SortHeader label="Stock" sortKey="stock" align="right" />
              <th className="px-3 py-2.5 text-right font-semibold text-gray-500">Badge</th>
              <th className="px-3 py-2.5 text-right font-semibold text-gray-500">Visibility</th>
              <SortHeader label="Updated" sortKey="updatedAt" align="right" />
              <th className="px-3 py-2.5 text-right font-semibold text-gray-500">Actions</th>
            </tr>
          </thead>

          <tbody>
            {pagination.pageItems.length === 0 ? (
              <tr>
                <td colSpan={10} className="px-3 py-10 text-center">
                  <Package className="mx-auto mb-2 h-6 w-6 text-gray-300" />
                  <p className="text-xs font-medium text-gray-600">No products found</p>
                  <p className="mt-0.5 text-[11px] text-gray-400">
                    {products.length === 0
                      ? 'Add your first product to get started'
                      : 'Try adjusting your search or filters'}
                  </p>
                </td>
              </tr>
            ) : (
              pagination.pageItems.map((p) => {
                const thumbnail = p.image || p.images?.[0] || p.thumbnail

                return (
                  <tr
                    key={p.id}
                    className="border-b border-gray-100 last:border-0 hover:bg-gray-50/60"
                  >
                    <td className="px-3 py-2">
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(p.id)}
                        onChange={() => toggleSelection(p.id)}
                        aria-label={`Select ${p.name}`}
                        className="accent-orange-600"
                      />
                    </td>
                    <td className="px-3 py-2">
                      <div className="flex items-center gap-2.5">
                        {thumbnail ? (
                          <img
                            src={thumbnail}
                            alt=""
                            className="h-8 w-8 shrink-0 rounded-md border border-gray-200 object-cover"
                          />
                        ) : (
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-gray-100 text-gray-400">
                            <Package className="h-3.5 w-3.5" />
                          </span>
                        )}
                        <p className="truncate font-medium" style={{ color: 'var(--color-text)' }}>
                          {p.name}
                        </p>
                      </div>
                    </td>
                    <td className="truncate px-3 py-2 text-gray-600">{p.brand || '—'}</td>
                    <td className="truncate px-3 py-2 capitalize text-gray-600">{p.category || '—'}</td>
                    <td className="px-3 py-2 text-right font-medium" style={{ color: 'var(--color-text)' }}>
                      {formatKes(p.price)}
                    </td>
                    <td className="px-3 py-2 text-right">
                      <StockBadge stock={getFallbackStock(p)} />
                    </td>
                    <td className="truncate px-3 py-2 text-right text-gray-500">{p.badge || '—'}</td>
                    <td className="truncate px-3 py-2 text-right text-gray-500">
                      {STATUS_LABELS[p.status || 'active']}
                    </td>
                    <td className="px-3 py-2 text-right text-gray-500">{formatUpdatedDate(p)}</td>
                    <td className="px-3 py-2">
                      <div className="flex justify-end gap-2.5">
                        <button type="button" onClick={() => setViewProduct(p)} aria-label={`View ${p.name}`}>
                          <Eye className="h-3.5 w-3.5 text-gray-600" />
                        </button>
                        <button type="button" onClick={() => setEditing(p)} aria-label="Edit">
                          <Pencil className="h-3.5 w-3.5" style={{ color: 'var(--color-signal)' }} />
                        </button>
                        <button type="button" onClick={() => handleDelete(p.id)} aria-label="Delete">
                          <Trash2 className="h-3.5 w-3.5 text-red-500" />
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>

      <Pagination {...pagination} itemLabel="products" />

      {editing && (
        <ProductForm
          product={editing === 'new' ? null : editing}
          categories={categories}
          onSave={handleSave}
          onClose={() => setEditing(null)}
        />
      )}

      {viewProduct && (
        <SharedProductDetailsModal
          product={viewProduct}
          categories={categories}
          onClose={() => setViewProduct(null)}
          onEdit={(product) => {
            setViewProduct(null)
            setEditing(product)
          }}
        />
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={deleteTarget?.type === 'bulk' ? 'Delete selected products?' : 'Delete product?'}
        message={
          deleteTarget?.type === 'bulk'
            ? `This will permanently remove ${deleteTarget.products.length} selected products from the catalog.`
            : `This will remove "${deleteTarget?.products[0]?.name}" from the catalog.`
        }
        confirmText="Delete"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  )
}