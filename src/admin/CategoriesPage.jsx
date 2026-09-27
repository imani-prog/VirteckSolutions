import { useEffect, useMemo, useState } from 'react'
import { Plus, Trash2, Pencil, X, Search, Tags, Package, AlertTriangle, Eraser, MoreVertical } from 'lucide-react'
import { getCategories, saveCategories, getProducts, saveProducts } from './adminStore'
import { useStatus } from '../components/status/StatusContext'
import ConfirmDialog from '../components/ConfirmDialog'
import { Eye } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

function StatCard({ icon: Icon, iconClassName, value, label }) {
  return (
    <div className="inline-flex  gap-2.5 rounded-lg border border-gray-200 px-17 py-4">
      <Icon className={`h-4 w-4 ${iconClassName}`} />
      <div>
        <p className="text-base font-semibold leading-tight" style={{ color: 'var(--color-text)' }}>
          {value}
        </p>
        <p className="text-[10px] leading-tight" style={{ color: 'var(--color-text-soft)' }}>
          {label}
        </p>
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

function getCategoryName(category) {
  return typeof category === 'string' ? category : category.name
}

function getCategoryId(category) {
  return typeof category === 'string' ? category : category.id || category.name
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

    return { total: categories.length, inUse, empty }
  }, [categories, productCounts])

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
    
    return list
  }, [categories, query, filterStatus, productCounts])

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
    persistCategories([...categories, { id, name: trimmed, icon: 'accessory' }])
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
            : { ...c, name: trimmed }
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

    const count = productCounts[getCategoryId(deleteTarget)] || 0

    try {
      persistCategories(categories.filter((c) => getCategoryId(c) !== getCategoryId(deleteTarget)))
      showSuccess(`"${getCategoryName(deleteTarget)}" category deleted`)
      
      if (count > 0) {
        showWarning(`${count} product(s) are now uncategorized`, { duration: 5000 })
      }
      
      setDeleteTarget(null)
    } catch (error) {
      showError('Failed to delete category')
    }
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

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold sm:text-2xl" style={{ color: 'var(--color-text)' }}>
            Categories
          </h1>

        </div>
      </div>

      {/* Compact stats - inline, not full width */}
      <div className="flex flex-wrap gap-4">
        <StatCard icon={Tags} iconClassName="text-[color:var(--color-signal)]" value={stats.total} label="Total" />
        <StatCard icon={Package} iconClassName="text-green-600" value={stats.inUse} label="In use" />
        <StatCard icon={AlertTriangle} iconClassName="text-amber-600" value={stats.empty} label="Empty" />
      </div>

      {/* Controls - right aligned */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-end">
        {/* Add form */}
        <form onSubmit={handleAdd} className="flex gap-2 sm:max-w-md">
          <input
            value={name}
            onChange={(e) => {
              setName(e.target.value)
              setAddError('')
            }}
            placeholder="New category name"
            className="flex-1 rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:border-orange-500"
          />
          <button
            type="submit"
            className="flex shrink-0 items-center gap-1.5 rounded-md px-3 py-2 text-sm font-medium text-white transition-opacity hover:opacity-90"
            style={{ backgroundColor: 'var(--color-signal)' }}
          >
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">Add</span>
          </button>
        </form>

        {/* Search */}
        <div className="relative sm:max-w-xs">
          <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gray-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search..."
            className="h-9 w-full rounded-md border border-gray-200 bg-transparent pl-8 pr-3 text-xs outline-none transition-colors focus:border-orange-500"
            style={{ color: 'var(--color-text)' }}
          />
        </div>

        {/* Filter */}
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="h-9 rounded-md border border-gray-200 bg-transparent px-2.5 text-xs outline-none focus:border-orange-500"
          style={{ color: 'var(--color-text)' }}
        >
          <option value="all">All categories</option>
          <option value="inUse">In use only</option>
          <option value="empty">Empty only</option>
        </select>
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
                  <div className="flex items-center gap-2.5">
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
                    {count > 0 ? 'Active' : 'Empty'}
                  </span>
                </div>

                {/* Stats */}
                <div className="mt-4 flex items-center justify-between rounded-md bg-gray-50 px-3 py-2">
                  <div>
                    <p className="text-[10px] font-medium uppercase tracking-wide text-gray-500">
                      Products
                    </p>
                    <p className="text-lg font-semibold" style={{ color: 'var(--color-text)' }}>
                      {count}
                    </p>
                  </div>
                  <Package className="h-8 w-8 text-gray-300" />
                </div>

{/* Actions */}
<div className="mt-4 flex gap-2">
  <button
    type="button"
    onClick={() => navigate(`/admin/categories/${categoryId}`)}
    className="flex flex-1 items-center justify-center gap-1.5 rounded-md border border-gray-300 px-3 py-2 text-xs font-medium transition-colors hover:bg-gray-50"
    style={{ color: 'var(--color-text)' }}
  >
    <Eye className="h-3.5 w-3.5" />
    View
  </button>
  
  <button
    type="button"
    onClick={() => openEdit(c)}
    className="flex flex-1 items-center justify-center gap-1.5 rounded-md border border-gray-300 px-3 py-2 text-xs font-medium transition-colors hover:bg-gray-50"
    style={{ color: 'var(--color-text)' }}
  >
    <Pencil className="h-3.5 w-3.5" />
    Rename
  </button>
  
  {count > 0 && (
    <button
      type="button"
      onClick={() => requestClear(c)}
      className="flex flex-1 items-center justify-center gap-1.5 rounded-md border border-gray-300 px-3 py-2 text-xs font-medium transition-colors hover:bg-gray-50"
      style={{ color: 'var(--color-text)' }}
    >
      <Eraser className="h-3.5 w-3.5" />
      Clear
    </button>
  )}
  
  <button
    type="button"
    onClick={() => requestDelete(c)}
    className="flex items-center justify-center rounded-md border border-gray-300 px-3 py-2 text-xs font-medium transition-colors hover:bg-red-50 hover:border-red-300"
  >
    <Trash2 className="h-3.5 w-3.5 text-red-500" />
  </button>
</div>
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

      {/* Delete Confirm Dialog */}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete category?"
        message={
          deleteTarget
            ? `Are you sure you want to delete "${getCategoryName(deleteTarget)}"? ${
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