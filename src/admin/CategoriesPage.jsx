import { useEffect, useMemo, useState } from 'react'
import { Plus, Trash2, Pencil, X, Search, Tags, Package, AlertTriangle } from 'lucide-react'
import { getCategories, saveCategories, getProducts } from './adminStore'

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

// Products store the category's id (see ProductForm's <select>), so this
// is the key used everywhere counts are looked up.
function getCategoryId(category) {
  return typeof category === 'string' ? category : category.id || category.name
}

export default function CategoriesPage() {
  const [categories, setCategories] = useState([])
  const [products, setProducts] = useState([])
  const [name, setName] = useState('')
  const [addError, setAddError] = useState('')

  const [query, setQuery] = useState('')

  const [editModal, setEditModal] = useState(null) // category being edited, or null
  const [editName, setEditName] = useState('')
  const [editError, setEditError] = useState('')

  useEffect(() => {
    setCategories(getCategories())
    setProducts(getProducts())
  }, [])

  const persist = (list) => {
    setCategories(list)
    saveCategories(list)
  }

  /* ------------------------------------------------------------
   * Product counts per category
   * ------------------------------------------------------------
   * Products store the category's id, not its display name (see
   * ProductForm.jsx: <option value={c.id}>{c.name}</option>), so
   * counts are keyed and looked up by id everywhere below.
   */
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
    if (!q) return categories
    return categories.filter((c) => getCategoryName(c).toLowerCase().includes(q))
  }, [categories, query])

  const nameExists = (value, excludeId = null) => {
    const normalized = value.trim().toLowerCase()
    return categories.some(
      (c) => getCategoryName(c).toLowerCase() === normalized && getCategoryId(c) !== excludeId,
    )
  }

  /* ------------------------------------------------------------
   * Add
   * ------------------------------------------------------------ */
  const handleAdd = (e) => {
    e.preventDefault()
    const trimmed = name.trim()

    if (!trimmed) return

    if (nameExists(trimmed)) {
      setAddError('A category with this name already exists.')
      return
    }

    const id = trimmed.toLowerCase().replace(/\s+/g, '-')
    persist([...categories, { id, name: trimmed, icon: 'accessory' }])
    setName('')
    setAddError('')
  }

  /* ------------------------------------------------------------
   * Edit / rename
   * ------------------------------------------------------------ */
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

    persist(
      categories.map((c) =>
        getCategoryId(c) === categoryId
          ? typeof c === 'string'
            ? trimmed
            : { ...c, name: trimmed }
          : c,
      ),
    )

    closeEdit()
  }

  /* ------------------------------------------------------------
   * Delete
   * ------------------------------------------------------------ */
  const handleDelete = (category) => {
    const count = productCounts[getCategoryId(category)] || 0

    const message =
      count > 0
        ? `${count} product${count === 1 ? ' uses' : 's use'} this category. Delete it anyway?`
        : 'Delete this category?'

    if (!confirm(message)) return

    persist(categories.filter((c) => getCategoryId(c) !== getCategoryId(category)))
  }

  return (
    <div>
      <h1 className="text-xl font-semibold sm:text-2xl" style={{ color: 'var(--color-text)' }}>
        Categories
      </h1>
      <p className="mt-1 text-sm" style={{ color: 'var(--color-text-soft)' }}>
        Organize your catalog into categories customers can browse.
      </p>

      {/* Stat cards */}
      <div className="mt-5 grid grid-cols-3 gap-3">
        <StatCard icon={Tags} iconClassName="text-[color:var(--color-signal)]" value={stats.total} label="Total categories" />
        <StatCard icon={Package} iconClassName="text-green-600" value={stats.inUse} label="In use" />
        <StatCard icon={AlertTriangle} iconClassName="text-amber-600" value={stats.empty} label="Empty" />
      </div>

      {/* Add form */}
      <form onSubmit={handleAdd} className="mt-5">
        <div className="flex gap-2">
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
            Add
          </button>
        </div>
        {addError && <p className="mt-1.5 text-xs font-medium text-red-600">{addError}</p>}
      </form>

      {/* Search */}
      <div className="relative mt-4 max-w-xs">
        <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gray-400" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search categories..."
          className="h-9 w-full rounded-md border border-gray-200 bg-transparent pl-8 pr-3 text-xs outline-none transition-colors focus:border-orange-500"
          style={{ color: 'var(--color-text)' }}
        />
      </div>

      {/* List */}
      <div className="mt-4 overflow-hidden rounded-lg border border-gray-200">
        {filteredCategories.length === 0 ? (
          <div className="px-4 py-10 text-center">
            <Tags className="mx-auto mb-2 h-6 w-6 text-gray-300" />
            <p className="text-xs font-medium text-gray-600">No categories found</p>
            <p className="mt-0.5 text-[11px] text-gray-400">
              {categories.length === 0 ? 'Add your first category above' : 'Try a different search'}
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-gray-100">
            {filteredCategories.map((c) => {
              const count = productCounts[getCategoryId(c)] || 0

              return (
                <li
                  key={getCategoryId(c)}
                  className="flex items-center justify-between gap-3 px-4 py-3 text-sm hover:bg-gray-50/60"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md"
                      style={{ backgroundColor: 'var(--color-paper)', color: 'var(--color-signal)' }}
                    >
                      <Tags className="h-3.5 w-3.5" />
                    </span>

                    <div className="min-w-0">
                      <p className="truncate font-medium" style={{ color: 'var(--color-text)' }}>
                        {getCategoryName(c)}
                      </p>
                      <p className="text-[11px]" style={{ color: 'var(--color-text-soft)' }}>
                        {count} product{count === 1 ? '' : 's'}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-3">
                    <span
                      className="rounded-full px-2 py-0.5 text-[10px] font-medium"
                      style={{
                        backgroundColor: count > 0 ? '#DCFCE7' : '#F1F5F9',
                        color: count > 0 ? '#16A34A' : '#64748B',
                      }}
                    >
                      {count} in stock
                    </span>

                    <button type="button" onClick={() => openEdit(c)} aria-label="Rename category">
                      <Pencil className="h-3.5 w-3.5" style={{ color: 'var(--color-signal)' }} />
                    </button>
                    <button type="button" onClick={() => handleDelete(c)} aria-label="Delete category">
                      <Trash2 className="h-3.5 w-3.5 text-red-500" />
                    </button>
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </div>

      <p className="mt-4 text-xs" style={{ color: 'var(--color-text-soft)' }}>
        New categories use a generic icon by default; add a matching entry to <code>categoryIcon</code> in{' '}
        <code>Icons.jsx</code> for a custom one.
      </p>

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
    </div>
  )
}