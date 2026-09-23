import { useEffect, useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { getCategories, saveCategories } from './adminStore'

export default function CategoriesPage() {
  const [categories, setCategories] = useState([])
  const [name, setName] = useState('')

  useEffect(() => {
    setCategories(getCategories())
  }, [])

  const persist = (list) => {
    setCategories(list)
    saveCategories(list)
  }

  const handleAdd = (e) => {
    e.preventDefault()
    const trimmed = name.trim()
    if (!trimmed) return
    const id = trimmed.toLowerCase().replace(/\s+/g, '-')
    persist([...categories, { id, name: trimmed, icon: 'accessory' }])
    setName('')
  }

  const handleDelete = (id) => {
    if (!confirm('Delete this category?')) return
    persist(categories.filter((c) => c.id !== id))
  }

  return (
    <div>
      <h1 className="font-display text-xl font-semibold sm:text-2xl" style={{ color: 'var(--color-text)' }}>Categories</h1>

      <form onSubmit={handleAdd} className="mt-5 flex gap-2">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="New category name"
          className="flex-1 rounded-md border border-gray-300 px-3 py-2 text-sm"
        />
        <button type="submit" className="flex items-center gap-1.5 rounded-md px-3 py-2 text-sm font-medium text-white" style={{ backgroundColor: 'var(--color-signal)' }}>
          <Plus className="h-4 w-4" />
          Add
        </button>
      </form>

      <ul className="mt-5 divide-y divide-gray-200 rounded-xl border border-gray-300">
        {categories.map((c) => (
          <li key={c.id} className="flex items-center justify-between px-4 py-3 text-sm">
            {c.name}
            <button type="button" onClick={() => handleDelete(c.id)} aria-label="Delete">
              <Trash2 className="h-4 w-4 text-red-500" />
            </button>
          </li>
        ))}
      </ul>

      <p className="mt-4 text-xs" style={{ color: 'var(--color-text-soft)' }}>
        New categories use a generic icon by default; add a matching entry to <code>categoryIcon</code> in <code>Icons.jsx</code> for a custom one.
      </p>
    </div>
  )
}