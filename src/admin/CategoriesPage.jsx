import { useEffect, useMemo, useState } from 'react'
import { Plus, Trash2, Pencil, X, Search, Tags, Package, AlertTriangle, Eraser, Download, Wallet, CheckSquare, Eye, MoreHorizontal, LayoutGrid, List } from 'lucide-react'
import { getCategories, saveCategories, getProducts, saveProducts } from './adminStore'
import { useStatus } from '../components/status/StatusContext'
import ConfirmDialog from '../components/ConfirmDialog'
import { useNavigate } from 'react-router-dom'
import {
  escapeCsv,
  formatCompactKes,
  formatProductTimestamp,
  getCategoryId,
  getCategoryName,
  getInventoryStats,
  getProductStatus,
  PRODUCT_STATUS_LABELS,
} from './productHelpers'

function StatCard({ icon: Icon, iconClassName, value, label, detail }) {
  return (
    <div className="flex min-w-0 items-start gap-3 rounded-lg border border-gray-200 bg-white px-4 py-3">
      <span className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-orange-50 ${iconClassName}`}>
        <Icon className="h-4 w-4" />
      </span>
      <div className="min-w-0">
        <p className="text-lg font-semibold leading-tight" style={{ color: 'var(--color-text)' }}>
          {value}
        </p>
        <p className="mt-0.5 text-xs font-medium leading-tight" style={{ color: 'var(--color-text-soft)' }}>
          {label}
        </p>
        {detail && <p className="mt-1 text-[11px] leading-tight text-gray-400">{detail}</p>}
      </div>
    </div>
  )
}

function Modal({ title, description, onClose, children }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button type="button" aria-label="Close modal" onClick={onClose} className="absolute inset-0 bg-black/40" />

      <div
        className="relative z-10 w-full max-w-md overflow-hidden rounded-xl border border-gray-300 shadow-xl"
        style={{ backgroundColor: 'var(--color-paper-raised)' }}
      >
        <div className="flex items-start justify-between gap-4 border-b border-gray-200 p-5">
          <div className="min-w-0">
            <h2 className="text-base font-semibold" style={{ color: 'var(--color-text)' }}>
              {title}
            </h2>
            {description && (
              <p className="mt-1 text-xs leading-5" style={{ color: 'var(--color-text-soft)' }}>
                {description}
              </p>
            )}
          </div>

          <button type="button" onClick={onClose} className="shrink-0 rounded-md p-1.5 hover:bg-gray-100">
            <X className="h-4 w-4" style={{ color: 'var(--color-text-soft)' }} />
          </button>
        </div>

        <div className="p-5">{children}</div>
      </div>
    </div>
  )
}

export default function CategoriesPage() {
  const { showSuccess, showError, showWarning } = useStatus()

  const navigate = useNavigate()
  
  const [categories, setCategories] = useState([])
  const [products, setProducts] = useState([])
  const [name, setName] = useState('')
  const [addError, setAddError] = useState('')

  const [query, setQuery] = useState('')
  const [filterStatus, setFilterStatus] = useState('all') // all | inUse | empty
  const [moreFiltersOpen, setMoreFiltersOpen] = useState(false)
  const [sort, setSort] = useState({ key: 'name', direction: 'asc' })
  const [selectedIds, setSelectedIds] = useState([])
  const [openMenuId, setOpenMenuId] = useState(null)
  const [viewMode, setViewMode] = useState('cards')
  const [bulkAction, setBulkAction] = useState('')
  const [bulkStatus, setBulkStatus] = useState('active')
  const [undoState, setUndoState] = useState(null)

  const [editModal, setEditModal] = useState(null)
  const [editName, setEditName] = useState('')
  const [editError, setEditError] = useState('')

  // Confirm dialogs
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [clearTarget, setClearTarget] = useState(null)

  useEffect(() => {
    setCategories(getCategories())
    setProducts(getProducts())
  }, [])

  useEffect(() => {
    if (!undoState) return undefined
    const timer = setTimeout(() => setUndoState(null), 5000)
    return () => clearTimeout(timer)
  }, [undoState])

  const persistCategories = (list) => {
    setCategories(list)
    saveCategories(list)
  }

  const persistProducts = (list) => {
    setProducts(list)
    saveProducts(list)
  }

  const productCounts = useMemo(() => {
    const counts = {}
    products.forEach((p) => {
      if (!p.category) return
      counts[p.category] = (counts[p.category] || 0) + 1
    })
    return counts
  }, [products])

  const stats = useMemo(() => {
    const inUse = categories.filter((c) => (productCounts[getCategoryId(c)] || 0) > 0).length
    const empty = categories.length - inUse

    const inventory = getInventoryStats(products)
    const active = products.filter((product) => getProductStatus(product) === 'active').length
    return {
      total: categories.length,
      inUse,
      empty,
      units: inventory.units,
      value: inventory.value,
      active,
    }
  }, [categories, productCounts, products])

  const filteredCategories = useMemo(() => {
    const q = query.trim().toLowerCase()
    
    let list = categories
    
    // Apply status filter
    if (filterStatus === 'inUse') {
      list = list.filter((c) => (productCounts[getCategoryId(c)] || 0) > 0)
    } else if (filterStatus === 'empty') {
      list = list.filter((c) => (productCounts[getCategoryId(c)] || 0) === 0)
    }
    
    // Apply search
    if (q) {
      list = list.filter((c) => getCategoryName(c).toLowerCase().includes(q))
    }
    
    return [...list].sort((a, b) => {
      const aId = getCategoryId(a)
      const bId = getCategoryId(b)
      const aValue = sort.key === 'products'
        ? productCounts[aId] || 0
        : getCategoryName(a).toLowerCase()
      const bValue = sort.key === 'products'
        ? productCounts[bId] || 0
        : getCategoryName(b).toLowerCase()
      if (aValue === bValue) return 0
      return (aValue < bValue ? -1 : 1) * (sort.direction === 'asc' ? 1 : -1)
    })
  }, [categories, query, filterStatus, productCounts, sort])

  const nameExists = (value, excludeId = null) => {
    const normalized = value.trim().toLowerCase()
    return categories.some(
      (c) => getCategoryName(c).toLowerCase() === normalized && getCategoryId(c) !== excludeId,
    )
  }

  const handleAdd = (e) => {
    e.preventDefault()
    const trimmed = name.trim()

    if (!trimmed) return

    if (nameExists(trimmed)) {
      setAddError('A category with this name already exists.')
      return
    }

    const id = trimmed.toLowerCase().replace(/\s+/g, '-')
    const now = new Date().toISOString()
    persistCategories([...categories, { id, name: trimmed, icon: 'accessory', status: 'active', createdAt: now, updatedAt: now }])
    setName('')
    setAddError('')
    showSuccess(`"${trimmed}" category added successfully!`)
  }

  const openEdit = (category) => {
    setEditModal(category)
    setEditName(getCategoryName(category))
    setEditError('')
  }

  const closeEdit = () => {
    setEditModal(null)
    setEditName('')
    setEditError('')
  }

  const handleEditSubmit = (e) => {
    e.preventDefault()
    const trimmed = editName.trim()
    const categoryId = getCategoryId(editModal)

    if (!trimmed) return

    if (nameExists(trimmed, categoryId)) {
      setEditError('A category with this name already exists.')
      return
    }

    persistCategories(
      categories.map((c) =>
        getCategoryId(c) === categoryId
          ? typeof c === 'string'
            ? trimmed
            : { ...c, name: trimmed, updatedAt: new Date().toISOString() }
          : c,
      ),
    )

    showSuccess(`Category renamed to "${trimmed}"`)
    closeEdit()
  }

  // Delete category
  const requestDelete = (category) => {
    setDeleteTarget(category)
  }

  const handleDeleteConfirm = () => {
    if (!deleteTarget) return

    const targets = deleteTarget.bulk ? deleteTarget.categories : [deleteTarget]
    const targetIds = new Set(targets.map(getCategoryId))

    try {
      persistCategories(categories.filter((c) => !targetIds.has(getCategoryId(c))))
      setUndoState({ categories: targets })
      setSelectedIds((current) => current.filter((id) => !targetIds.has(id)))
      showSuccess(`Deleted ${targets.length} categor${targets.length === 1 ? 'y' : 'ies'}`)

      const productCount = targets.reduce((sum, category) => sum + (productCounts[getCategoryId(category)] || 0), 0)
      if (productCount > 0) {
        showWarning(`${productCount} product(s) are now uncategorized`, { duration: 5000 })
      }
      setDeleteTarget(null)
    } catch (error) {
      showError('Failed to delete category')
    }

  }

  const undoDelete = () => {
    if (!undoState) return
    const restoredIds = new Set(undoState.categories.map(getCategoryId))
    persistCategories([
      ...undoState.categories,
      ...categories.filter((category) => !restoredIds.has(getCategoryId(category))),
    ])
    setUndoState(null)
    showSuccess('Category deletion undone')
  }

  // Clear products from category
  const requestClear = (category) => {
    setClearTarget(category)
  }

  const handleClearConfirm = () => {
    if (!clearTarget) return

    const categoryId = getCategoryId(clearTarget)
    const count = productCounts[categoryId] || 0

    try {
      const updatedProducts = products.filter((p) => p.category !== categoryId)
      persistProducts(updatedProducts)
      
      showSuccess(`Cleared ${count} product(s) from "${getCategoryName(clearTarget)}"`)
      setClearTarget(null)
    } catch (error) {
      showError('Failed to clear products')
    }
  }

  const toggleSelection = (categoryId) => {
      setSelectedIds((current) =>
        current.includes(categoryId)
          ? current.filter((id) => id !== categoryId)
          : [...current, categoryId],
      )
    }

  const clearFilters = () => {
      setQuery('')
      setFilterStatus('all')
      setSort({ key: 'name', direction: 'asc' })
    }

  const handleBulkAction = () => {
      if (!selectedIds.length || !bulkAction) return
      if (bulkAction === 'delete') {
        setDeleteTarget({ bulk: true, categories: categories.filter((category) => selectedIds.includes(getCategoryId(category))) })
      } else if (bulkAction === 'status') {
        const now = new Date().toISOString()
        persistCategories(categories.map((category) =>
          selectedIds.includes(getCategoryId(category))
            ? { ...category, status: bulkStatus, updatedAt: now }
            : category,
        ))
        showSuccess(`Updated ${selectedIds.length} categor${selectedIds.length === 1 ? 'y' : 'ies'}`)
        setSelectedIds([])
      }
      setBulkAction('')
    }

  const handleExport = () => {
      const selected = categories.filter((category) => selectedIds.includes(getCategoryId(category)))
      const source = selected.length ? selected : filteredCategories
      if (!source.length) {
        showError('There are no categories to export')
        return
      }
      const rows = [
        ['Category name', 'Category ID', 'Products', 'Inventory units', 'Inventory value', 'Status', 'Created', 'Updated'],
        ...source.map((category) => {
          const categoryId = getCategoryId(category)
          const categoryProducts = products.filter((product) => product.category === categoryId)
          const inventory = getInventoryStats(categoryProducts)
          return [
            getCategoryName(category),
            categoryId,
            categoryProducts.length,
            inventory.units,
            inventory.value,
            category.status ? PRODUCT_STATUS_LABELS[getProductStatus(category)] : categoryProducts.length ? 'In use' : 'Empty',
            formatProductTimestamp(category, 'createdAt'),
            formatProductTimestamp(category),
          ]
        }),
      ]
      const csv = `\uFEFF${rows.map((row) => row.map(escapeCsv).join(',')).join('\n')}`
      const link = document.createElement('a')
      link.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }))
      link.download = `categories-${new Date().toISOString().slice(0, 10)}.csv`
      link.click()
      URL.revokeObjectURL(link.href)
      showSuccess(`Exported ${source.length} categor${source.length === 1 ? 'y' : 'ies'}`)
  }

  const renderCategoryActions = (category, compact = false) => {
    const categoryId = getCategoryId(category)
    const count = productCounts[categoryId] || 0
    return (
      <div className={`flex items-center gap-2 ${compact ? 'justify-end' : 'mt-4'}`}>
        <button
          type="button"
          onClick={() => navigate(`/admin/categories/${categoryId}`)}
          className="inline-flex items-center justify-center gap-1.5 rounded-md border border-gray-300 px-3 py-2 text-xs font-medium transition-colors hover:bg-gray-50"
          style={{ color: 'var(--color-text)' }}
        >
          <Eye className="h-3.5 w-3.5" />
          View
        </button>
        <button
          type="button"
          onClick={() => openEdit(category)}
          className="inline-flex items-center justify-center gap-1.5 rounded-md border border-gray-300 px-3 py-2 text-xs font-medium transition-colors hover:bg-gray-50"
          style={{ color: 'var(--color-text)' }}
        >
          <Pencil className="h-3.5 w-3.5" />
          Rename
        </button>
        <div className="relative">
          <button
            type="button"
            onClick={() => setOpenMenuId((current) => current === categoryId ? null : categoryId)}
            className="rounded-md border border-gray-300 p-2 text-gray-600 transition-colors hover:bg-gray-50"
            aria-label={`More actions for ${getCategoryName(category)}`}
            aria-expanded={openMenuId === categoryId}
          >
            <MoreHorizontal className="h-4 w-4" />
          </button>
          {openMenuId === categoryId && (
            <div className="absolute right-0 top-full z-20 mt-1 w-36 rounded-md border border-gray-200 bg-white p-1 shadow-lg">
              {count > 0 && (
                <button type="button" onClick={() => { setOpenMenuId(null); requestClear(category) }} className="flex w-full items-center gap-2 rounded px-2 py-1.5 text-left text-xs text-gray-700 hover:bg-gray-50">
                  <Eraser className="h-3.5 w-3.5" /> Clear products
                </button>
              )}
              <button type="button" onClick={() => { setOpenMenuId(null); requestDelete(category) }} className="flex w-full items-center gap-2 rounded px-2 py-1.5 text-left text-xs text-red-600 hover:bg-red-50">
                <Trash2 className="h-3.5 w-3.5" /> Delete category
              </button>
            </div>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-xl font-semibold sm:text-2xl" style={{ color: 'var(--color-text)' }}>
          Categories
        </h1>
        <p className="text-sm text-gray-500">
          Organize your catalog and monitor category inventory at a glance.
        </p>
      </div>

      <section aria-label="Category overview">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-gray-700">Overview</h2>
          <span className="text-xs text-gray-400">{stats.total} categories</span>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard icon={Tags} iconClassName="text-[color:var(--color-signal)]" value={stats.total} label="Total categories" detail={`${stats.inUse} currently in use`} />
          <StatCard icon={Package} iconClassName="text-orange-600" value={stats.units} label="Inventory units" detail={`${stats.active} active products`} />
          <StatCard icon={Wallet} iconClassName="text-orange-600" value={formatCompactKes(stats.value)} label="Inventory value" detail="Estimated retail value" />
          <StatCard icon={AlertTriangle} iconClassName="text-orange-600" value={stats.empty} label="Empty categories" detail="Ready for products" />
        </div>
      </section>

      <section className="rounded-lg border border-gray-200 bg-white p-4" aria-label="Category tools">
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-3 xl:flex-nowrap">
            <div className="mr-auto min-w-36">
              <h2 className="text-sm font-semibold text-gray-700">Manage categories</h2>
              <p className="mt-0.5 text-xs text-gray-400">Create and organize your catalog.</p>
            </div>
            <form onSubmit={handleAdd} className="flex shrink-0 gap-2">
              <input
                value={name}
                onChange={(e) => {
                  setName(e.target.value)
                  setAddError('')
                }}
                placeholder="New category name"
                aria-label="New category name"
                className="h-9 w-52 rounded-md border border-gray-300 px-3 text-sm outline-none focus:border-orange-500"
              />
              <button
                type="submit"
                className="flex h-9 shrink-0 items-center gap-1.5 rounded-md px-3 text-sm font-medium text-white transition-opacity hover:opacity-90"
                style={{ backgroundColor: 'var(--color-signal)' }}
              >
                <Plus className="h-4 w-4" />
                Add
              </button>
            </form>
            <div className="relative w-56 shrink-0">
              <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gray-400" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search categories..."
                className="h-9 w-full rounded-md border border-gray-200 bg-transparent pl-8 pr-3 text-sm outline-none transition-colors focus:border-orange-500"
                style={{ color: 'var(--color-text)' }}
              />
            </div>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="h-9 w-36 shrink-0 rounded-md border border-gray-200 bg-transparent px-2.5 text-sm outline-none focus:border-orange-500"
              style={{ color: 'var(--color-text)' }}
            >
              <option value="all">All categories</option>
              <option value="inUse">In use only</option>
              <option value="empty">Empty only</option>
            </select>
            <button type="button" onClick={() => setMoreFiltersOpen((open) => !open)} className="h-9 shrink-0 rounded-md border border-gray-200 px-3 text-xs font-medium hover:bg-gray-50">
          {moreFiltersOpen ? 'Hide options' : 'More options'}
            </button>
            <button type="button" onClick={handleExport} className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-md border border-gray-200 px-3 text-xs font-medium hover:bg-gray-50">
          <Download className="h-3.5 w-3.5" /> Export CSV
            </button>
            <div className="inline-flex h-9 shrink-0 rounded-md border border-gray-200 p-0.5" aria-label="Category layout">
          <button type="button" onClick={() => setViewMode('cards')} className={`inline-flex items-center gap-1 rounded px-2 py-1.5 text-xs ${viewMode === 'cards' ? 'bg-orange-50 text-orange-700' : 'text-gray-500 hover:bg-gray-50'}`} aria-pressed={viewMode === 'cards'}>
            <LayoutGrid className="h-3.5 w-3.5" /> Cards
          </button>
          <button type="button" onClick={() => setViewMode('list')} className={`inline-flex items-center gap-1 rounded px-2 py-1.5 text-xs ${viewMode === 'list' ? 'bg-orange-50 text-orange-700' : 'text-gray-500 hover:bg-gray-50'}`} aria-pressed={viewMode === 'list'}>
            <List className="h-3.5 w-3.5" /> List
          </button>
            </div>
          </div>
        </div>
      </section>

      {moreFiltersOpen && (
        <div className="flex flex-wrap items-center gap-2 rounded-lg border border-gray-200 p-3">
          <span className="text-xs text-gray-500">Sort by</span>
          <select value={sort.key} onChange={(event) => setSort((current) => ({ ...current, key: event.target.value }))} className="h-8 rounded-md border border-gray-200 px-2 text-xs">
            <option value="name">Name</option>
            <option value="products">Product count</option>
          </select>
          <button type="button" onClick={() => setSort((current) => ({ ...current, direction: current.direction === 'asc' ? 'desc' : 'asc' }))} className="h-8 rounded-md border border-gray-200 px-2 text-xs">
            {sort.direction === 'asc' ? 'Ascending' : 'Descending'}
          </button>
          {(query || filterStatus !== 'all') && <button type="button" onClick={clearFilters} className="text-xs font-medium text-orange-600 hover:underline">Clear filters</button>}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2 rounded-lg border border-gray-200 p-3">
        <button type="button" onClick={() => setSelectedIds(selectedIds.length === filteredCategories.length ? [] : filteredCategories.map(getCategoryId))} className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-600 hover:text-orange-600">
          <CheckSquare className="h-3.5 w-3.5" /> {selectedIds.length === filteredCategories.length && filteredCategories.length ? 'Deselect all' : 'Select all'}
        </button>
        <span className="text-xs font-medium text-gray-600">{selectedIds.length} selected</span>
        <select value={bulkAction} onChange={(event) => setBulkAction(event.target.value)} className="h-8 rounded-md border border-gray-200 px-2 text-xs">
          <option value="">Bulk action</option>
          <option value="status">Change status</option>
          <option value="delete">Delete selected</option>
        </select>
        {bulkAction === 'status' && <select value={bulkStatus} onChange={(event) => setBulkStatus(event.target.value)} className="h-8 rounded-md border border-gray-200 px-2 text-xs">
          {Object.entries(PRODUCT_STATUS_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>}
        <button type="button" disabled={!selectedIds.length || !bulkAction} onClick={handleBulkAction} className="rounded-md bg-orange-600 px-3 py-2 text-xs font-medium text-white disabled:opacity-40">Apply</button>
        {selectedIds.length > 0 && <button type="button" onClick={() => setSelectedIds([])} className="text-xs text-orange-600 hover:underline">Clear selection</button>}
      </div>

      {addError && <p className="text-xs font-medium text-red-600">{addError}</p>}

      {/* Category cards grid */}
      {filteredCategories.length === 0 ? (
        <div className="rounded-lg border border-gray-200 px-4 py-10 text-center">
          <Tags className="mx-auto mb-2 h-6 w-6 text-gray-300" />
          <p className="text-xs font-medium text-gray-600">No categories found</p>
          <p className="mt-0.5 text-[11px] text-gray-400">
            {categories.length === 0 ? 'Add your first category above' : 'Try a different search or filter'}
          </p>
        </div>
      ) : viewMode === 'list' ? (
        <div className="overflow-x-auto rounded-lg border border-gray-200">
          <table className="w-full min-w-[720px] text-left text-xs">
            <thead className="border-b border-gray-200 bg-gray-50">
              <tr>
                <th className="w-10 px-3 py-2.5" />
                <th className="px-3 py-2.5 font-semibold text-gray-500">Category</th>
                <th className="px-3 py-2.5 font-semibold text-gray-500">Products</th>
                <th className="px-3 py-2.5 font-semibold text-gray-500">Inventory value</th>
                <th className="px-3 py-2.5 font-semibold text-gray-500">Status</th>
                <th className="px-3 py-2.5 font-semibold text-gray-500">Updated</th>
                <th className="px-3 py-2.5 text-right font-semibold text-gray-500">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredCategories.map((category) => {
                const categoryId = getCategoryId(category)
                const count = productCounts[categoryId] || 0
                const inventory = getInventoryStats(products.filter((product) => product.category === categoryId))
                return (
                  <tr key={categoryId} className="border-b border-gray-100 last:border-0 hover:bg-gray-50/60">
                    <td className="px-3 py-3">
                      <input type="checkbox" checked={selectedIds.includes(categoryId)} onChange={() => toggleSelection(categoryId)} aria-label={`Select ${getCategoryName(category)}`} className="accent-orange-600" />
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex items-center gap-2">
                        <span className="flex h-8 w-8 items-center justify-center rounded-md bg-orange-50 text-orange-600"><Tags className="h-4 w-4" /></span>
                        <div>
                          <p className="font-semibold" style={{ color: 'var(--color-text)' }}>{getCategoryName(category)}</p>
                          <p className="text-[10px] text-gray-400">ID: {categoryId}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3 font-medium" style={{ color: 'var(--color-text)' }}>{count}</td>
                    <td className="px-3 py-3 font-medium" style={{ color: 'var(--color-text)' }}>{formatCompactKes(inventory.value)}</td>
                    <td className="px-3 py-3"><span className="rounded-full bg-gray-100 px-2 py-0.5 text-[10px] font-medium text-gray-600">{count ? 'In use' : 'Empty'}</span></td>
                    <td className="whitespace-nowrap px-3 py-3 text-[10px] text-gray-500">{formatProductTimestamp(category)}</td>
                    <td className="px-3 py-3">{renderCategoryActions(category, true)}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredCategories.map((c) => {
            const count = productCounts[getCategoryId(c)] || 0
            const categoryId = getCategoryId(c)
            const categoryName = getCategoryName(c)

            return (
              <div
                key={categoryId}
                className="group relative rounded-lg border border-gray-200 p-4 transition-all hover:border-gray-300 hover:shadow-sm"
                style={{ backgroundColor: 'var(--color-paper-raised)' }}
              >
                {/* Header */}
                <div className="flex items-start justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <label className="flex shrink-0 items-center" title={`Select ${categoryName}`}>
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(categoryId)}
                        onChange={() => toggleSelection(categoryId)}
                        aria-label={`Select ${categoryName}`}
                        className="accent-orange-600"
                      />
                    </label>
                    <span
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg"
                      style={{ backgroundColor: 'var(--color-paper)', color: 'var(--color-signal)' }}
                    >
                      <Tags className="h-5 w-5" />
                    </span>
                    <div className="min-w-0">
                      <h3 className="truncate text-sm font-semibold" style={{ color: 'var(--color-text)' }}>
                        {categoryName}
                      </h3>
                      <p className="text-[11px]" style={{ color: 'var(--color-text-soft)' }}>
                        ID: {categoryId}
                      </p>
                    </div>
                  </div>

                    {/* Status badge */}
                  <span
                    className="shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium"
                    style={{
                      backgroundColor: count > 0 ? '#DCFCE7' : '#F1F5F9',
                      color: count > 0 ? '#16A34A' : '#64748B',
                    }}
                  >
                    {c.status && c.status !== 'active' ? PRODUCT_STATUS_LABELS[c.status] : count > 0 ? 'In use' : 'Empty'}
                  </span>
                </div>

                {/* Stats */}
                <div className="mt-4 grid grid-cols-2 gap-2 rounded-md bg-gray-50 px-3 py-2">
                  <div>
                    <p className="text-[10px] font-medium uppercase tracking-wide text-gray-500">
                      Products
                    </p>
                    <p className="text-lg font-semibold" style={{ color: 'var(--color-text)' }}>
                      {count}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] font-medium uppercase tracking-wide text-gray-500">Value</p>
                    <p className="text-sm font-semibold" style={{ color: 'var(--color-text)' }}>
                      {formatCompactKes(getInventoryStats(products.filter((product) => product.category === categoryId)).value)}
                    </p>
                  </div>
                </div>
                <div className="mt-2 space-y-0.5 text-[10px] text-gray-400">
                  <p>Created: {formatProductTimestamp(c, 'createdAt')}</p>
                  <p>Updated: {formatProductTimestamp(c)}</p>
                </div>

                {renderCategoryActions(c)}
              </div>
            )
          })}
        </div>
      )}

      {/* Edit Modal */}
      {editModal && (
        <Modal title="Rename category" description="Update this category's display name." onClose={closeEdit}>
          <form onSubmit={handleEditSubmit}>
            <label className="block">
              <span className="text-xs font-semibold" style={{ color: 'var(--color-text-soft)' }}>
                Category name
              </span>
              <input
                autoFocus
                value={editName}
                onChange={(e) => {
                  setEditName(e.target.value)
                  setEditError('')
                }}
                className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none"
              />
            </label>

            {editError && <p className="mt-1.5 text-xs font-medium text-red-600">{editError}</p>}

            <div className="mt-5 flex flex-col-reverse gap-2 border-t border-gray-200 pt-4 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={closeEdit}
                className="w-full rounded-md border border-gray-300 px-4 py-2 text-sm font-medium sm:w-auto"
                style={{ color: 'var(--color-text)' }}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="w-full rounded-md px-4 py-2 text-sm font-medium text-white sm:w-auto"
                style={{ backgroundColor: 'var(--color-signal)' }}
              >
                Save changes
              </button>
            </div>
          </form>
        </Modal>
      )}

      {undoState && (
        <div className="fixed bottom-4 left-1/2 z-40 flex -translate-x-1/2 items-center gap-3 rounded-lg bg-gray-900 px-4 py-3 text-xs text-white shadow-xl">
          <span>Category deletion completed.</span>
          <button type="button" onClick={undoDelete} className="font-semibold text-orange-300 hover:text-orange-200">Undo</button>
        </div>
      )}

      {/* Delete Confirm Dialog */}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete category?"
        message={
          deleteTarget
            ? deleteTarget.bulk
              ? `Are you sure you want to delete ${deleteTarget.categories.length} selected categories? Products assigned to them will become uncategorized.`
              : `Are you sure you want to delete "${getCategoryName(deleteTarget)}"? ${
                  (productCounts[getCategoryId(deleteTarget)] || 0) > 0
                    ? `${productCounts[getCategoryId(deleteTarget)]} product(s) will become uncategorized.`
                    : 'This action cannot be undone.'
                }`
            : ''
        }
        confirmText="Delete category"
        cancelText="Keep category"
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
        type="danger"
      />

      {/* Clear Products Confirm Dialog */}
      <ConfirmDialog
        open={Boolean(clearTarget)}
        title="Clear all products?"
        message={
          clearTarget
            ? `This will remove all ${productCounts[getCategoryId(clearTarget)] || 0} product(s) from "${getCategoryName(clearTarget)}". The products will be permanently deleted.`
            : ''
        }
        confirmText="Clear products"
        cancelText="Cancel"
        onConfirm={handleClearConfirm}
        onCancel={() => setClearTarget(null)}
        type="warning"
      />
    </div>
  )
}