import { useMemo, useState } from 'react'
import { Boxes, AlertTriangle, XCircle, Search, ChevronUp, ChevronDown, Package } from 'lucide-react'
import { getProducts, getCategories } from './adminStore'

// Deterministic mock stock count, standing in until real inventory tracking
// exists on the backend.
function mockStock(id) {
  let hash = 0
  for (let i = 0; i < id.length; i++) hash = (hash * 31 + id.charCodeAt(i)) % 97
  return hash % 25
}

const STATUS_FILTERS = [
  { id: 'all', label: 'All stock' },
  { id: 'in', label: 'In stock' },
  { id: 'low', label: 'Low stock' },
  { id: 'out', label: 'Out of stock' },
]

function statusFor(count) {
  if (count === 0) return { id: 'out', label: 'Out of stock', bg: '#FEE2E2', color: '#DC2626' }
  if (count <= 5) return { id: 'low', label: 'Low stock', bg: '#FEF3C7', color: '#B45309' }
  return { id: 'in', label: 'In stock', bg: '#DCFCE7', color: '#16A34A' }
}

function StatCard({ icon: Icon, iconClassName, value, label }) {
  return (
    <div
      className="rounded-lg border border-gray-200 p-3.5"
      style={{ backgroundColor: 'var(--color-paper-raised)' }}
    >
      <Icon className={`h-4.5 w-4.5 ${iconClassName}`} />
      <p className="mt-2.5 text-xl font-semibold" style={{ color: 'var(--color-text)' }}>
        {value}
      </p>
      <p className="mt-0.5 text-[11px]" style={{ color: 'var(--color-text-soft)' }}>
        {label}
      </p>
    </div>
  )
}

export default function InventoryPage() {
  const products = getProducts()
  const categories = getCategories()

  const [query, setQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [sort, setSort] = useState({ key: 'name', direction: 'asc' })

  const stock = useMemo(
    () => products.map((p) => ({ ...p, stock: mockStock(p.id) })),
    [products],
  )

  const lowStock = stock.filter((p) => p.stock > 0 && p.stock <= 5)
  const outOfStock = stock.filter((p) => p.stock === 0)

  const filtered = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()

    let list = stock.filter((p) => {
      if (categoryFilter !== 'all' && p.category !== categoryFilter) return false
      if (statusFilter !== 'all' && statusFor(p.stock).id !== statusFilter) return false

      if (!normalizedQuery) return true
      const haystack = [p.name, p.brand, p.category].filter(Boolean).join(' ').toLowerCase()
      return haystack.includes(normalizedQuery)
    })

    list = [...list].sort((a, b) => {
      let aVal
      let bVal

      if (sort.key === 'stock') {
        aVal = a.stock
        bVal = b.stock
      } else {
        aVal = String(a[sort.key] || '').toLowerCase()
        bVal = String(b[sort.key] || '').toLowerCase()
      }

      if (aVal < bVal) return sort.direction === 'asc' ? -1 : 1
      if (aVal > bVal) return sort.direction === 'asc' ? 1 : -1
      return 0
    })

    return list
  }, [stock, query, categoryFilter, statusFilter, sort])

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

  const hasActiveFilters = query.trim() || categoryFilter !== 'all' || statusFilter !== 'all'

  const clearFilters = () => {
    setQuery('')
    setCategoryFilter('all')
    setStatusFilter('all')
  }

  return (
    <div>
      <h1 className="text-xl font-semibold sm:text-2xl" style={{ color: 'var(--color-text)' }}>
        Inventory
      </h1>
      <p className="mt-1 text-sm" style={{ color: 'var(--color-text-soft)' }}>
        Stock levels below are estimated for display until real inventory tracking is connected.
      </p>

      {/* Stat cards */}
      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
        <StatCard
          icon={Boxes}
          iconClassName="text-[color:var(--color-signal)]"
          value={stock.length}
          label="Tracked products"
        />
        <StatCard icon={AlertTriangle} iconClassName="text-amber-600" value={lowStock.length} label="Low stock" />
        <StatCard icon={XCircle} iconClassName="text-red-600" value={outOfStock.length} label="Out of stock" />
      </div>

      {/* Filters */}
      <div className="mt-5 flex flex-col gap-2.5 sm:flex-row sm:items-center">
        <div className="relative flex-1 sm:max-w-xs">
          <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gray-400" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search inventory..."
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
            return (
              <option key={name} value={name} className="capitalize">
                {name}
              </option>
            )
          })}
        </select>

        <select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
          className="h-9 rounded-md border border-gray-200 bg-transparent px-2.5 text-xs outline-none focus:border-orange-500"
          style={{ color: 'var(--color-text)' }}
        >
          {STATUS_FILTERS.map((filter) => (
            <option key={filter.id} value={filter.id}>
              {filter.label}
            </option>
          ))}
        </select>

        {hasActiveFilters && (
          <button type="button" onClick={clearFilters} className="text-xs font-medium text-orange-600 hover:underline">
            Clear filters
          </button>
        )}

        <span className="ml-auto text-[11px] text-gray-400">
          {filtered.length} of {stock.length} products
        </span>
      </div>

      {/* Table */}
      <div className="mt-4 overflow-x-auto rounded-lg border border-gray-200">
        <table className="w-full min-w-140 text-left text-xs">
          <thead>
            <tr className="border-b border-gray-200" style={{ backgroundColor: 'var(--color-gray-100)' }}>
              <SortHeader label="Product" sortKey="name" />
              <SortHeader label="Category" sortKey="category" />
              <SortHeader label="Stock" sortKey="stock" align="right" />
              <th className="px-3 py-2.5 font-semibold text-gray-500">Status</th>
            </tr>
          </thead>

          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-3 py-10 text-center">
                  <Package className="mx-auto mb-2 h-6 w-6 text-gray-300" />
                  <p className="text-xs font-medium text-gray-600">No products found</p>
                  <p className="mt-0.5 text-[11px] text-gray-400">
                    {stock.length === 0
                      ? 'Add products to start tracking inventory'
                      : 'Try adjusting your search or filters'}
                  </p>
                </td>
              </tr>
            ) : (
              filtered.map((p) => {
                const s = statusFor(p.stock)
                return (
                  <tr key={p.id} className="border-b border-gray-100 last:border-0 hover:bg-gray-50/60">
                    <td className="px-3 py-2 font-medium" style={{ color: 'var(--color-text)' }}>
                      {p.name}
                    </td>
                    <td className="px-3 py-2 capitalize text-gray-600">{p.category || '—'}</td>
                    <td className="px-3 py-2 text-right text-gray-600">{p.stock}</td>
                    <td className="px-3 py-2">
                      <span
                        className="rounded-full px-2 py-0.5 text-[10px] font-medium"
                        style={{ backgroundColor: s.bg, color: s.color }}
                      >
                        {s.label}
                      </span>
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}