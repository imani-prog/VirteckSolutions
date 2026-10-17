import { useMemo, useState } from 'react'
import {
  AlertTriangle,
  Boxes,
  ChevronDown,
  ChevronUp,
  ClipboardList,
  History,
  Plus,
  RefreshCw,
  Search,
  TrendingDown,
  Warehouse,
  XCircle,
} from 'lucide-react'
import { formatKes } from '../config'
import { getCategories, getInventoryMovements, getProducts, saveInventoryMovements, saveProducts } from './adminStore'
import { getFallbackStock } from './stock'
import { formatProductTimestamp, getProductCategoryName } from './productHelpers'
import { useStatus } from '../components/status/StatusContext'
import Pagination, { usePagination } from './Pagination'

const STATUS_FILTERS = [
  { id: 'all', label: 'All stock' },
  { id: 'in', label: 'In stock' },
  { id: 'low', label: 'Low stock' },
  { id: 'out', label: 'Out of stock' },
]

function statusFor(count, threshold = 5) {
  if (count === 0) return { id: 'out', label: 'Out of stock', className: 'bg-red-100 text-red-700' }
  if (count <= threshold) return { id: 'low', label: 'Low stock', className: 'bg-amber-100 text-amber-700' }
  return { id: 'in', label: 'In stock', className: 'bg-emerald-100 text-emerald-700' }
}

function StatCard({ icon: Icon, value, label, detail, tone = 'text-orange-600' }) {
  return (
    <div className="border border-gray-200 bg-white p-3.5">
      <Icon className={`h-4 w-4 ${tone}`} />
      <p className="mt-2 text-xl font-semibold text-gray-800">{value}</p>
      <p className="text-[11px] font-medium text-gray-600">{label}</p>
      <p className="mt-1 text-[11px] text-gray-400">{detail}</p>
    </div>
  )
}

function formatMovementDate(value) {
  return value ? new Date(value).toLocaleString() : 'Unknown time'
}

export default function InventoryPage() {
  const { showSuccess, showError } = useStatus()
  const [products, setProducts] = useState(getProducts())
  const categories = getCategories()
  const [movements, setMovements] = useState(getInventoryMovements())
  const [query, setQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [sort, setSort] = useState({ key: 'name', direction: 'asc' })
  const [selectedIds, setSelectedIds] = useState([])
  const [adjustment, setAdjustment] = useState({ productId: '', type: 'restock', quantity: '', note: '' })
  const [bulkQuantity, setBulkQuantity] = useState('')
  const [showHistory, setShowHistory] = useState(false)

  const inventory = useMemo(() => products.map((product) => ({
    ...product,
    stock: getFallbackStock(product),
    reorderThreshold: Number.isFinite(Number(product.reorderThreshold)) ? Number(product.reorderThreshold) : 5,
  })), [products])

  const lowStock = inventory.filter((product) => product.stock > 0 && product.stock <= product.reorderThreshold)
  const outOfStock = inventory.filter((product) => product.stock === 0)
  const totalUnits = inventory.reduce((sum, product) => sum + product.stock, 0)
  const inventoryValue = inventory.reduce((sum, product) => sum + product.stock * Number(product.price || 0), 0)

  const categoryValues = useMemo(() => {
    const values = inventory.reduce((result, product) => {
      const name = getProductCategoryName(product, categories)
      result[name] = (result[name] || 0) + product.stock * Number(product.price || 0)
      return result
    }, {})
    return Object.entries(values).sort(([, a], [, b]) => b - a)
  }, [inventory, categories])

  const filtered = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()
    return inventory
      .filter((product) => {
        if (categoryFilter !== 'all' && product.category !== categoryFilter) return false
        if (statusFilter !== 'all' && statusFor(product.stock, product.reorderThreshold).id !== statusFilter) return false
        if (!normalizedQuery) return true
        return [product.name, product.brand, getProductCategoryName(product, categories)]
          .filter(Boolean)
          .join(' ')
          .toLowerCase()
          .includes(normalizedQuery)
      })
      .sort((a, b) => {
        const first = sort.key === 'stock' || sort.key === 'reorderThreshold'
          ? a[sort.key]
          : sort.key === 'value'
            ? a.stock * a.price
            : String(a[sort.key] || '').toLowerCase()
        const second = sort.key === 'stock' || sort.key === 'reorderThreshold'
          ? b[sort.key]
          : sort.key === 'value'
            ? b.stock * b.price
            : String(b[sort.key] || '').toLowerCase()
        if (first === second) return 0
        return (first < second ? -1 : 1) * (sort.direction === 'asc' ? 1 : -1)
      })
  }, [inventory, query, categoryFilter, statusFilter, sort, categories])
  const pagination = usePagination(filtered, 10)

  const updateStock = (productIds, type, quantity, note = '') => {
    const amount = Number(quantity)
    if (!productIds.length || !Number.isInteger(amount) || amount <= 0) {
      showError('Enter a positive whole-number quantity')
      return
    }

    const now = new Date().toISOString()
    const selectedProducts = products.filter((product) => productIds.includes(product.id))
    const newMovements = []
    const updatedProducts = products.map((product) => {
      if (!productIds.includes(product.id)) return product
      const previousStock = getFallbackStock(product)
      const newStock = type === 'remove'
        ? Math.max(0, previousStock - amount)
        : previousStock + amount
      newMovements.push({
        id: `movement-${Date.now()}-${product.id}`,
        productId: product.id,
        productName: product.name,
        type,
        quantity: Math.abs(newStock - previousStock),
        previousStock,
        newStock,
        note: note.trim() || (type === 'restock' ? 'Stock received' : 'Stock adjustment'),
        createdAt: now,
      })
      return { ...product, stock: newStock, stockUpdatedAt: now, updatedAt: now }
    })
    if (!selectedProducts.length) return
    setProducts(updatedProducts)
    setMovements((current) => [...newMovements, ...current])
    saveProducts(updatedProducts)
    saveInventoryMovements([...newMovements, ...movements])
    showSuccess(`Updated stock for ${selectedProducts.length} product${selectedProducts.length === 1 ? '' : 's'}`)
    setAdjustment({ productId: '', type: 'restock', quantity: '', note: '' })
    setBulkQuantity('')
    setSelectedIds([])
  }

  const updateThreshold = (productId, value) => {
    const threshold = Number(value)
    if (!Number.isInteger(threshold) || threshold < 0) return
    const updatedProducts = products.map((product) => product.id === productId
      ? { ...product, reorderThreshold: threshold }
      : product)
    setProducts(updatedProducts)
    saveProducts(updatedProducts)
  }

  const toggleSort = (key) => setSort((current) => current.key === key
    ? { key, direction: current.direction === 'asc' ? 'desc' : 'asc' }
    : { key, direction: 'asc' })

  const SortHeader = ({ label, sortKey, align = 'left' }) => (
    <th className={`cursor-pointer select-none px-3 py-2.5 text-${align} font-semibold text-gray-500`} onClick={() => toggleSort(sortKey)}>
      <span className="inline-flex items-center gap-1">{label}{sort.key === sortKey && (sort.direction === 'asc' ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />)}</span>
    </th>
  )

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-gray-500">Operations</p>
          <h1 className="text-xl font-semibold text-gray-800 sm:text-2xl">Inventory control</h1>
          <p className="mt-1 text-xs text-gray-500">Monitor stock health, record movements, and keep replenishment decisions visible.</p>
        </div>
        <button type="button" onClick={() => setShowHistory((value) => !value)} className="inline-flex items-center gap-2 border border-gray-300 px-3 py-2 text-xs font-medium text-gray-700 hover:border-orange-500 hover:text-orange-600">
          <History className="h-3.5 w-3.5" /> {showHistory ? 'Hide audit history' : 'View audit history'}
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard icon={Boxes} value={totalUnits} label="Units on hand" detail={`${inventory.length} tracked products`} />
        <StatCard icon={AlertTriangle} value={lowStock.length} label="Reorder attention" detail="At or below threshold" tone="text-amber-600" />
        <StatCard icon={XCircle} value={outOfStock.length} label="Out of stock" detail="Needs immediate action" tone="text-red-600" />
        <StatCard icon={Warehouse} value={formatKes(inventoryValue)} label="Inventory value" detail="At current catalog price" tone="text-blue-600" />
      </div>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.35fr)_minmax(280px,0.65fr)]">
        <section className="border border-gray-200 bg-white p-4">
          <div className="flex items-center gap-2">
            <RefreshCw className="h-4 w-4 text-orange-600" />
            <div>
              <h2 className="text-sm font-semibold text-gray-800">Record stock movement</h2>
              <p className="text-[11px] text-gray-500">Restock incoming units or remove damaged and corrected quantities.</p>
            </div>
          </div>
          <div className="mt-3 grid gap-2 sm:grid-cols-4">
            <select value={adjustment.productId} onChange={(event) => setAdjustment({ ...adjustment, productId: event.target.value })} className="h-9 border border-gray-300 px-2 text-xs sm:col-span-2">
              <option value="">Select product</option>
              {inventory.map((product) => <option key={product.id} value={product.id}>{product.name} ({product.stock} on hand)</option>)}
            </select>
            <select value={adjustment.type} onChange={(event) => setAdjustment({ ...adjustment, type: event.target.value })} className="h-9 border border-gray-300 px-2 text-xs">
              <option value="restock">Restock</option>
              <option value="remove">Remove stock</option>
            </select>
            <input type="number" min="1" step="1" value={adjustment.quantity} onChange={(event) => setAdjustment({ ...adjustment, quantity: event.target.value })} placeholder="Quantity" className="h-9 border border-gray-300 px-2 text-xs" />
            <input value={adjustment.note} onChange={(event) => setAdjustment({ ...adjustment, note: event.target.value })} placeholder="Reason or supplier note" className="h-9 border border-gray-300 px-2 text-xs sm:col-span-3" />
            <button type="button" onClick={() => updateStock([adjustment.productId], adjustment.type, adjustment.quantity, adjustment.note)} className="inline-flex h-9 items-center justify-center gap-1 bg-orange-600 px-3 text-xs font-medium text-white hover:bg-orange-700"><Plus className="h-3.5 w-3.5" /> Apply movement</button>
          </div>
        </section>

        <section className="border border-gray-200 bg-white p-4">
          <div className="flex items-center gap-2">
            <ClipboardList className="h-4 w-4 text-orange-600" />
            <div><h2 className="text-sm font-semibold text-gray-800">Bulk stock update</h2><p className="text-[11px] text-gray-500">{selectedIds.length} products selected</p></div>
          </div>
          <div className="mt-3 flex gap-2">
            <input type="number" min="1" step="1" value={bulkQuantity} onChange={(event) => setBulkQuantity(event.target.value)} placeholder="Units" className="h-9 min-w-0 flex-1 border border-gray-300 px-2 text-xs" />
            <button type="button" disabled={!selectedIds.length} onClick={() => updateStock(selectedIds, 'restock', bulkQuantity, 'Bulk restock')} className="h-9 border border-orange-600 px-2.5 text-xs font-medium text-orange-600 disabled:cursor-not-allowed disabled:opacity-40">Add units</button>
            <button type="button" disabled={!selectedIds.length} onClick={() => updateStock(selectedIds, 'remove', bulkQuantity, 'Bulk stock adjustment')} className="h-9 border border-gray-300 px-2.5 text-xs font-medium text-gray-700 disabled:cursor-not-allowed disabled:opacity-40">Remove</button>
          </div>
        </section>
      </div>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_280px]">
        <section>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 sm:max-w-xs"><Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gray-400" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search inventory..." className="h-9 w-full border border-gray-200 pl-8 pr-3 text-xs outline-none focus:border-orange-500" /></div>
            <select value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)} className="h-9 border border-gray-200 px-2 text-xs"><option value="all">All categories</option>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select>
            <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className="h-9 border border-gray-200 px-2 text-xs">{STATUS_FILTERS.map((filter) => <option key={filter.id} value={filter.id}>{filter.label}</option>)}</select>
            <span className="ml-auto text-[11px] text-gray-400">{filtered.length} of {inventory.length} products</span>
          </div>
          <div className="mt-3 overflow-x-auto border border-gray-200 bg-white">
            <table className="w-full min-w-[850px] text-left text-xs">
              <thead><tr className="border-b border-gray-200 bg-gray-50"><th className="w-10 px-3 py-2.5"><input type="checkbox" checked={pagination.pageItems.length > 0 && pagination.pageItems.every((product) => selectedIds.includes(product.id))} onChange={(event) => setSelectedIds((current) => event.target.checked ? [...new Set([...current, ...pagination.pageItems.map((product) => product.id)])] : current.filter((id) => !pagination.pageItems.some((product) => product.id === id)))} /></th><SortHeader label="Product" sortKey="name" /><SortHeader label="Category" sortKey="category" /><SortHeader label="On hand" sortKey="stock" align="right" /><SortHeader label="Reorder at" sortKey="reorderThreshold" align="right" /><SortHeader label="Value" sortKey="value" align="right" /><th className="px-3 py-2.5 font-semibold text-gray-500">Status</th><th className="px-3 py-2.5 font-semibold text-gray-500">Last changed</th></tr></thead>
              <tbody>
                {pagination.pageItems.map((product) => {
                  const status = statusFor(product.stock, product.reorderThreshold)
                  return <tr key={product.id} className="border-b border-gray-100 last:border-0 hover:bg-gray-50/60">
                    <td className="px-3 py-2"><input type="checkbox" checked={selectedIds.includes(product.id)} onChange={() => setSelectedIds((current) => current.includes(product.id) ? current.filter((id) => id !== product.id) : [...current, product.id])} /></td>
                    <td className="px-3 py-2 font-medium text-gray-800">{product.name}</td>
                    <td className="px-3 py-2 text-gray-600">{getProductCategoryName(product, categories)}</td>
                    <td className="px-3 py-2 text-right text-gray-700">{product.stock}</td>
                    <td className="px-3 py-2 text-right"><input type="number" min="0" value={product.reorderThreshold} onChange={(event) => updateThreshold(product.id, event.target.value)} className="w-14 border border-gray-200 px-1.5 py-1 text-right text-xs text-gray-600" aria-label={`Reorder threshold for ${product.name}`} /></td>
                    <td className="px-3 py-2 text-right text-gray-700">{formatKes(product.stock * Number(product.price || 0))}</td>
                    <td className="px-3 py-2"><span className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${status.className}`}>{status.label}</span></td>
                    <td className="px-3 py-2 text-[10px] text-gray-500">{formatProductTimestamp(product, 'stockUpdatedAt')}</td>
                  </tr>
                })}
              </tbody>
            </table>
          </div>
          <Pagination {...pagination} itemLabel="products" />
        </section>

        <aside className="space-y-4">
          <section className="border border-gray-200 bg-white p-4">
            <h2 className="text-xs font-semibold uppercase tracking-wide text-gray-500">Valuation by category</h2>
            <div className="mt-3 space-y-2">{categoryValues.map(([name, value]) => <div key={name} className="flex items-center justify-between gap-2 text-xs"><span className="truncate text-gray-600">{name}</span><span className="font-medium text-gray-800">{formatKes(value)}</span></div>)}</div>
          </section>
          <section className="border border-gray-200 bg-white p-4">
            <h2 className="text-xs font-semibold uppercase tracking-wide text-gray-500">Restock alerts</h2>
            <div className="mt-3 space-y-2">{[...outOfStock, ...lowStock].slice(0, 5).map((product) => <div key={product.id} className="flex items-start gap-2 text-xs"><TrendingDown className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" /><div><p className="font-medium text-gray-700">{product.name}</p><p className="text-[10px] text-gray-500">{product.stock} on hand · threshold {product.reorderThreshold}</p></div></div>)}{!outOfStock.length && !lowStock.length && <p className="text-xs text-gray-500">All products are above their reorder thresholds.</p>}</div>
          </section>
        </aside>
      </div>

      {showHistory && <section className="border border-gray-200 bg-white p-4"><h2 className="text-xs font-semibold uppercase tracking-wide text-gray-500">Stock audit history</h2><div className="mt-3 divide-y divide-gray-100">{movements.slice(0, 12).map((movement) => <div key={movement.id} className="flex flex-wrap items-center justify-between gap-2 py-2 text-xs"><div><p className="font-medium text-gray-700">{movement.productName} · {movement.type === 'restock' ? 'Restocked' : 'Stock removed'}</p><p className="text-[10px] text-gray-500">{movement.note} · {formatMovementDate(movement.createdAt)}</p></div><span className="text-gray-600">{movement.previousStock} → <strong className="text-gray-800">{movement.newStock}</strong></span></div>)}{!movements.length && <p className="py-3 text-xs text-gray-500">No stock movements recorded yet.</p>}</div></section>}
    </div>
  )
}
