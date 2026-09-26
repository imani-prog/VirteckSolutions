import { useEffect, useState } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { getProducts, saveProducts, getCategories } from './adminStore'
import ProductForm from './ProductForm'
import { formatKes } from '../config'

export default function ProductsPage() {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [editing, setEditing] = useState(null) // null | 'new' | product

  useEffect(() => {
    setProducts(getProducts())
    setCategories(getCategories())
  }, [])

  const persist = (list) => {
    setProducts(list)
    saveProducts(list)
  }

  const handleSave = (product) => {
    const exists = products.some((p) => p.id === product.id)
    persist(exists ? products.map((p) => (p.id === product.id ? product : p)) : [product, ...products])
    setEditing(null)
  }

  const handleDelete = (id) => {
    if (!confirm('Delete this product?')) return
    persist(products.filter((p) => p.id !== id))
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className=" text-xl font-semibold sm:text-2xl" style={{ color: 'var(--color-text)' }}>Products</h1>
        <button
          type="button"
          onClick={() => setEditing('new')}
          className="flex items-center gap-1.5 rounded-md px-3 py-2 text-sm font-medium text-white"
          style={{ backgroundColor: 'var(--color-signal)' }}
        >
          <Plus className="h-4 w-4" />
          Add product
        </button>
      </div>

      <div className="mt-5 overflow-x-auto border border-gray-300">
        <table className="w-full min-w-160 text-left text-sm">
          <thead>
            <tr className="border-b border-gray-300" style={{ backgroundColor: 'var(--color-gray-100)' }}>
              <th className="px-4 py-3 font-semibold">Product</th>
              <th className="px-4 py-3 font-semibold">Brand</th>
              <th className="px-4 py-3 font-semibold">Category</th>
              <th className="px-4 py-3 font-semibold">Price</th>
              <th className="px-4 py-3 font-semibold">Badge</th>
              <th className="px-4 py-3 font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id} className="border-b border-gray-200 last:border-0">
                <td className="px-2 py-3">
                  <p className="font-medium">{p.name}</p>

                </td>
                <td className="px-2 py-3">{p.brand}</td>
                <td className="px-2 py-3 capitalize">{p.category}</td>
                
                <td className="px-2 py-3">{formatKes(p.price)}</td>
                <td className="px-2 py-3">{p.badge || '—'}</td>
                <td className="px-2 py-3">
                  <div className="flex justify-end gap-2">
                    <button type="button" onClick={() => setEditing(p)} aria-label="Edit">
                      <Pencil className="h-4 w-4" style={{ color: 'var(--color-signal)' }} />
                    </button>
                    <button type="button" onClick={() => handleDelete(p.id)} aria-label="Delete">
                      <Trash2 className="h-4 w-4 text-red-500" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editing && (
        <ProductForm
          product={editing === 'new' ? null : editing}
          categories={categories}
          onSave={handleSave}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  )
}