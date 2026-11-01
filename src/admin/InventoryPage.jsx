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
  if (count === 0) return { id: 'out', label: 'Out of stock', className: 'text-red-700' }
  if (count <= threshold) return { id: 'low', label: 'Low stock', className: 'text-amber-700' }
  return { id: 'in', label: 'In stock', className: 'text-emerald-700' }
}

function StatCard({ icon: Icon, value, label, detail, tone = ' accent-text' }) {
  return (
    <div className="flex min-w-0 items-start gap-2.5 rounded-lg border border-gray-200 bg-white px-3 py-2.5">
      <Icon className={`h-4 w-4 shrink-0 ${tone}`} />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
          <p className="wrap-break-word text-lg font-semibold leading-none text-gray-800">{value}</p>
          <p className="wrap-break-word text-[11px] font-medium text-gray-600">{label}</p>
        </div>
        <p className="mt-1 wrap-break-word text-[10px] text-gray-400">{detail}</p>
      </div>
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

  const movementSummary = useMemo(() => {
    const summary = movements.reduce((result, movement) => {
      const key = movement.type === 'restock' ? 'Restocked' : 'Removed'
      result[key].events += 1
      result[key].units += Number(movement.quantity || 0)
      return result
    }, {
      Restocked: { events: 0, units: 0 },
      Removed: { events: 0, units: 0 },
    })
    return [
      { label: 'Restocked', ...summary.Restocked, tone: 'text-emerald-600' },
      { label: 'Removed', ...summary.Removed, tone: 'text-red-600' },
      {
        label: 'Net change',
        events: summary.Restocked.events + summary.Removed.events,
        units: summary.Restocked.units - summary.Removed.units,
        tone: summary.Restocked.units >= summary.Removed.units ? 'text-emerald-600' : 'text-red-600',
      },
    ]
  }, [movements])

  const replenishmentPlan = useMemo(() => inventory
    .filter((product) => product.stock <= product.reorderThreshold)
    .map((product) => {
      const targetStock = product.reorderThreshold + 1
      const unitsToAdd = Math.max(targetStock - product.stock, 1)
      return {
        ...product,
        unitsToAdd,
        estimatedCost: unitsToAdd * Number(product.price || 0),
      }
    })
    .sort((a, b) => b.estimatedCost - a.estimatedCost), [inventory])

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
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h1 className="text-xl font-semibold leading-tight text-gray-800 sm:text-2xl">Inventory control</h1>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
        <StatCard icon={Boxes} value={totalUnits} label="Units on hand" detail={`${inventory.length} tracked products`} />
        <StatCard icon={AlertTriangle} value={lowStock.length} label="Reorder attention" detail="At or below threshold" />
        <StatCard icon={XCircle} value={outOfStock.length} label="Out of stock" detail="Needs immediate action" />
        <StatCard icon={Warehouse} value={formatKes(inventoryValue)} label="Inventory value" detail="At current catalog price" />
      </div>

      <section className="grid gap-3 lg:grid-cols-2">
        <div className="rounded-lg border border-amber-200 bg-amber-50/40 p-3">
          <div className="mb-2 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-amber-600" />
              <h2 className="text-sm font-semibold text-gray-800">Low-stock products</h2>
            </div>
            <span className="text-[11px] text-gray-500">{lowStock.length} need review</span>
          </div>
          {lowStock.length > 0 ? (
            <div className="grid gap-1.5 sm:grid-cols-2">
              {lowStock.slice(0, 6).map((product) => (
                <div key={product.id} className="flex min-w-0 items-center justify-between gap-2 rounded-md border border-amber-100 bg-white px-2.5 py-2">
                  <span className="min-w-0 truncate text-xs font-medium text-gray-700" title={product.name}>{product.name}</span>
                  <span className="shrink-0 text-[10px] font-semibold text-amber-700">{product.stock} left</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-emerald-700">No low-stock products.</p>
          )}
        </div>

        <div className="rounded-lg border border-red-200 bg-red-50/40 p-3">
          <div className="mb-2 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <XCircle className="h-4 w-4 text-red-600" />
              <h2 className="text-sm font-semibold text-gray-800">Out-of-stock products</h2>
            </div>
            <span className="text-[11px] text-gray-500">{outOfStock.length} unavailable</span>
          </div>
          {outOfStock.length > 0 ? (
            <div className="grid gap-1.5 sm:grid-cols-2">
              {outOfStock.slice(0, 6).map((product) => (
                <div key={product.id} className="flex min-w-0 items-center justify-between gap-2 rounded-md border border-red-100 bg-white px-2.5 py-2">
                  <span className="min-w-0 truncate text-xs font-medium text-gray-700" title={product.name}>{product.name}</span>
                  <span className="shrink-0 text-[10px] font-semibold text-red-700">Restock now</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-emerald-700">No out-of-stock products.</p>
          )}
        </div>
      </section>

      <div className="grid gap-3 p-2.5 xl:grid-cols-[minmax(0,1.35fr)_minmax(280px,0.65fr)]">
        <section className="min-w-0 bg-white px-3 py-2.5">
          <div className="flex items-center gap-2">
            <RefreshCw className="h-4 w-4 accent-text" />
            <div>
              <h2 className="text-xs font-semibold text-gray-800">Record stock movement</h2>
              <p className="text-[11px] text-gray-500">Restock incoming units or remove damaged and corrected quantities.</p>
            </div>
          </div>
          <div className="mt-2.5 grid gap-2 sm:grid-cols-4">
            <select value={adjustment.productId} onChange={(event) => setAdjustment({ ...adjustment, productId: event.target.value })} className="h-9 rounded-md border border-gray-300 px-2 text-xs outline-none focus:outline-none accent-focus sm:col-span-2">
              <option value="">Select product</option>
              {inventory.map((product) => <option key={product.id} value={product.id}>{product.name} ({product.stock} on hand)</option>)}
            </select>
            <select value={adjustment.type} onChange={(event) => setAdjustment({ ...adjustment, type: event.target.value })} className="h-9 rounded-md border border-gray-300 px-2 text-xs outline-none focus:outline-none accent-focus">
              <option value="restock">Restock</option>
              <option value="remove">Remove stock</option>
            </select>
            <input type="number" min="1" step="1" value={adjustment.quantity} onChange={(event) => setAdjustment({ ...adjustment, quantity: event.target.value })} placeholder="Quantity" className="h-9 rounded-md border border-gray-300 px-2 text-xs outline-none focus:outline-none accent-focus" />
            <input value={adjustment.note} onChange={(event) => setAdjustment({ ...adjustment, note: event.target.value })} placeholder="Reason or supplier note" className="h-9 rounded-md border border-gray-300 px-2 text-xs outline-none focus:outline-none accent-focus sm:col-span-3" />
            <button type="button" onClick={() => updateStock([adjustment.productId], adjustment.type, adjustment.quantity, adjustment.note)} className="inline-flex h-9 items-center justify-center gap-1 rounded-md accent-bg px-3 text-xs font-medium text-white accent-hover-bg"><Plus className="h-3.5 w-3.5" /> Apply movement</button>
          </div>
        </section>

        <section className="min-w-0 bg-white px-3 py-2.5">
          <div className="flex items-center gap-2">
            <ClipboardList className="h-4 w-4 accent-text" />
            <div><h2 className="text-xs font-semibold text-gray-800">Bulk stock update</h2><p className="text-[11px] text-gray-500">{selectedIds.length} products selected</p></div>
          </div>
          <div className="mt-2.5 flex gap-2">
            <input type="number" min="1" step="1" value={bulkQuantity} onChange={(event) => setBulkQuantity(event.target.value)} placeholder="Units" className="h-9 min-w-0 flex-1 rounded-md border border-gray-300 px-2 text-xs outline-none focus:outline-none accent-focus" />
            <button type="button" disabled={!selectedIds.length} onClick={() => updateStock(selectedIds, 'restock', bulkQuantity, 'Bulk restock')} className="h-9 rounded-md border accent-border px-2.5 text-xs font-medium accent-text disabled:cursor-not-allowed disabled:opacity-40">Add units</button>
            <button type="button" disabled={!selectedIds.length} onClick={() => updateStock(selectedIds, 'remove', bulkQuantity, 'Bulk stock adjustment')} className="h-9 rounded-md border border-gray-300 px-2.5 text-xs font-medium text-gray-700 disabled:cursor-not-allowed disabled:opacity-40">Remove</button>
          </div>
        </section>
      </div>

      <div>
        <section>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 sm:max-w-xs"><Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gray-400" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search inventory..." className="h-9 w-full rounded-md border border-gray-200 pl-8 pr-3 text-xs outline-none accent-focus" /></div>
            <select value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)} className="h-9 rounded-md border border-gray-200 px-2 text-xs outline-none focus:outline-none accent-focus"><option value="all">All categories</option>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select>
            <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className="h-9 rounded-md border border-gray-200 px-2 text-xs outline-none focus:outline-none accent-focus">{STATUS_FILTERS.map((filter) => <option key={filter.id} value={filter.id}>{filter.label}</option>)}</select>
       
          </div>
          <div className="mt-3 grid gap-3 p-3 xl:grid-cols-[minmax(0,1fr)_minmax(340px,0.42fr)]">
            <div className="min-w-0 border border-gray-200 bg-white rounded-lg">
              <div className="overflow-x-auto">
                <table className="w-full min-w-140 table-fixed text-left text-[10px]">
                  <colgroup>
                    <col className="w-[4%]" />
                    <col className="w-[14%]" />
                    <col className="w-[7%]" />
                    <col className="w-[9%]" />
                    <col className="w-[14%]" />
                    <col className="w-[14%]" />
                    <col className="w-[16%]" />
                    <col className="w-[14%]" />
                  </colgroup>
                <thead><tr className="border-b border-gray-200 bg-gray-50"><th className="px-1.5 py-2"><input type="checkbox" checked={pagination.pageItems.length > 0 && pagination.pageItems.every((product) => selectedIds.includes(product.id))} onChange={(event) => setSelectedIds((current) => event.target.checked ? [...new Set([...current, ...pagination.pageItems.map((product) => product.id)])] : current.filter((id) => !pagination.pageItems.some((product) => product.id === id)))} /></th><SortHeader label="Product" sortKey="name" /><SortHeader label="Category" sortKey="category" /><SortHeader label="On hand" sortKey="stock" align="right" /><SortHeader label="Reorder" sortKey="reorderThreshold" align="right" /><SortHeader label="Value" sortKey="value" align="right" /><th className="px-1.5 py-2 font-semibold text-gray-500">Status</th><th className="px-1.5 py-2 font-semibold text-gray-500">Changed</th></tr></thead>
                <tbody>
                  {pagination.pageItems.map((product) => {
                    const status = statusFor(product.stock, product.reorderThreshold)
                    return <tr key={product.id} className="border-b border-gray-100 last:border-0 hover:bg-gray-50/60">
                      <td className="truncate px-1.5 py-1.5"><input type="checkbox" checked={selectedIds.includes(product.id)} onChange={() => setSelectedIds((current) => current.includes(product.id) ? current.filter((id) => id !== product.id) : [...current, product.id])} /></td>
                      <td className="truncate px-1.5 py-1.5 font-medium text-gray-800">{product.name}</td>
                      <td className="truncate px-1.5 py-1.5 text-gray-600">{getProductCategoryName(product, categories)}</td>
                      <td className="px-1.5 py-1.5 text-right text-gray-700">{product.stock}</td>
                      <td className="px-1.5 py-1.5 text-right"><input type="number" min="0" value={product.reorderThreshold} onChange={(event) => updateThreshold(product.id, event.target.value)} className="w-10 rounded-sm border border-gray-200 px-1 py-0.5 text-right text-[10px] text-gray-600 outline-none focus:outline-none accent-focus" aria-label={`Reorder threshold for ${product.name}`} /></td>
                      <td className="truncate px-1.5 py-1.5 text-right text-gray-700">{formatKes(product.stock * Number(product.price || 0))}</td>
                      <td className="truncate px-1.5 py-1.5"><span className={`rounded-full px-1 py-0.5 text-xs font-medium ${status.className}`}>{status.label}</span></td>
                      <td className="truncate px-1.5 py-1.5 text-[9px] text-gray-500">{formatProductTimestamp(product, 'stockUpdatedAt')}</td>
                    </tr>
                  })}
                </tbody>
                </table>
              </div>
              <div className="px-3 pb-3 pt-1">
                <Pagination {...pagination} itemLabel="products" />
              </div>
            </div>
            <aside className="border border-gray-200 bg-white rounded-lg p-3">
              <section>
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-xs font-semibold tracking-wide ">Stock audit history</h2>
              <History className="h-3.5 w-3.5 text-gray-400" />
            </div>
            <div className="mt-2 max-h-64 overflow-y-auto">
              <table className="w-full table-fixed text-left text-[10px]">
                <thead className="border-b border-gray-100 text-gray-500 bg-gray-100">
                  <tr><th className="w-[34%] py-1.5 pr-2 font-medium">Product</th><th className="w-[22%] py-1.5 pr-2 font-medium">Action</th><th className="w-[14%] py-1.5 pr-2 text-right font-medium">Qty</th><th className="w-[30%] py-1.5 text-right font-medium">Time</th></tr>
                </thead>
                <tbody>
                  {movements.slice(0, 8).map((movement) => (
                    <tr key={movement.id} className="border-b border-gray-50 last:border-0">
                      <td className="truncate py-1.5 pr-2 font-medium text-gray-700" title={movement.productName}>{movement.productName}</td>
                      <td className="truncate py-1.5 pr-2 text-gray-500">{movement.type === 'restock' ? 'Restock' : 'Removed'}</td>
                      <td className={`py-1.5 pr-2 text-right font-semibold ${movement.type === 'restock' ? 'text-emerald-600' : 'text-red-600'}`}>{movement.type === 'restock' ? '+' : '-'}{movement.quantity}</td>
                      <td className="whitespace-nowrap py-1.5 text-right text-gray-400">{formatMovementDate(movement.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {!movements.length && <p className="py-3 text-center text-[10px] text-gray-500">No stock movements recorded.</p>}
            </div>
              </section>
            </aside>
          </div>
        </section>

        <aside className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <section className="border border-gray-200 bg-white p-4 rounded-lg">
            <h2 className="text-xs font-semibold tracking-wide ">Valuation by category</h2>
            <div className="mt-3 space-y-2">{categoryValues.map(([name, value]) => <div key={name} className="flex items-center justify-between gap-2 text-xs"><span className="truncate text-gray-600">{name}</span><span className="font-medium text-gray-800">{formatKes(value)}</span></div>)}</div>
          </section>
          <section className="border border-gray-200 bg-white rounded-lg p-4">
            <h2 className="text-xs font-semibold tracking-wide ">Movement summary</h2>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full table-fixed text-left text-[10px]">
                <thead className="border-b border-gray-100 text-gray-500 bg-gray-100">
                  <tr>
                    <th className="w-[42%] py-1.5 pr-2 font-medium">Movement</th>
                    <th className="w-[28%] py-1.5 pr-2 text-right font-medium">Events</th>
                    <th className="w-[30%] py-1.5 text-right font-medium">Units</th>
                  </tr>
                </thead>
                <tbody>
                  {movementSummary.map((summary) => (
                    <tr key={summary.label} className="border-b border-gray-50 last:border-0">
                      <td className="py-1.5 pr-2 font-medium text-gray-700">{summary.label}</td>
                      <td className="py-1.5 pr-2 text-right text-gray-600">{summary.events}</td>
                      <td className={`py-1.5 text-right font-semibold ${summary.tone}`}>{summary.label === 'Net change' && summary.units > 0 ? '+' : ''}{summary.units}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
          <section className="border border-gray-200 bg-white rounded-lg p-4">
            <h2 className="text-xs font-semibold tracking-wide">Replenishment plan</h2>
            <div className="mt-3 overflow-x-auto">
              {replenishmentPlan.length > 0 ? (
                <table className="w-full table-fixed text-left text-[10px]">
                  <thead className="border-b border-gray-100 text-gray-500 bg-gray-100 rounded-lg">
                    <tr>
                      <th className="w-[40%] py-1.5 pr-2 font-medium">Product</th>
                      <th className="w-[18%] py-1.5 pr-2 text-right font-medium">Current stock</th>
                      <th className="w-[18%] py-1.5 pr-2 text-right font-medium">Reorder at</th>
                      <th className="w-[24%] py-1.5 text-right font-medium">Suggested action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {replenishmentPlan.slice(0, 5).map((product) => (
                      <tr key={product.id} className="border-b border-gray-50 rounded-lg last:border-0">
                        <td className="truncate py-1.5 pr-2 font-medium text-gray-700" title={product.name}>{product.name}</td>
                        <td className="py-1.5 pr-2 text-right text-gray-600">{product.stock}</td>
                        <td className="py-1.5 pr-2 text-right text-gray-600">{product.reorderThreshold}</td>
                        <td className="whitespace-nowrap py-1.5 text-right font-semibold accent-text">Add {product.unitsToAdd} units</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <p className="text-xs text-gray-500">No products currently need replenishment.</p>
              )}
            </div>
          </section>
        </aside>
      </div>

    </div>
  )
}
