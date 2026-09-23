import { useMemo } from 'react'
import { Boxes, AlertTriangle } from 'lucide-react'
import { getProducts } from './adminStore'

// Deterministic mock stock count, standing in until real inventory tracking
// exists on the backend.
function mockStock(id) {
  let hash = 0
  for (let i = 0; i < id.length; i++) hash = (hash * 31 + id.charCodeAt(i)) % 97
  return hash % 25
}

export default function InventoryPage() {
  const products = getProducts()
  const stock = useMemo(() => products.map((p) => ({ ...p, stock: mockStock(p.id) })), [products])

  const lowStock = stock.filter((p) => p.stock > 0 && p.stock <= 5)
  const outOfStock = stock.filter((p) => p.stock === 0)

  const statusFor = (count) => {
    if (count === 0) return { label: 'Out of stock', bg: '#FEE2E2', color: '#DC2626' }
    if (count <= 5) return { label: 'Low stock', bg: '#FEF3C7', color: '#B45309' }
    return { label: 'In stock', bg: '#DCFCE7', color: '#16A34A' }
  }

  return (
    <div>
      <h1 className="font-display text-xl font-semibold sm:text-2xl" style={{ color: 'var(--color-text)' }}>Inventory</h1>
      <p className="mt-1 text-sm" style={{ color: 'var(--color-text-soft)' }}>Stock levels below are estimated for display until real inventory tracking is connected.</p>

      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
        <div className="rounded-xl border border-gray-300 p-4" style={{ backgroundColor: 'var(--color-paper-raised)' }}>
          <Boxes className="h-5 w-5" style={{ color: 'var(--color-signal)' }} />
          <p className="mt-3 font-display text-2xl font-semibold" style={{ color: 'var(--color-text)' }}>{stock.length}</p>
          <p className="mt-0.5 text-xs" style={{ color: 'var(--color-text-soft)' }}>Tracked products</p>
        </div>
        <div className="rounded-xl border border-gray-300 p-4" style={{ backgroundColor: 'var(--color-paper-raised)' }}>
          <AlertTriangle className="h-5 w-5 text-amber-600" />
          <p className="mt-3 font-display text-2xl font-semibold" style={{ color: 'var(--color-text)' }}>{lowStock.length}</p>
          <p className="mt-0.5 text-xs" style={{ color: 'var(--color-text-soft)' }}>Low stock</p>
        </div>
        <div className="rounded-xl border border-gray-300 p-4" style={{ backgroundColor: 'var(--color-paper-raised)' }}>
          <AlertTriangle className="h-5 w-5 text-red-600" />
          <p className="mt-3 font-display text-2xl font-semibold" style={{ color: 'var(--color-text)' }}>{outOfStock.length}</p>
          <p className="mt-0.5 text-xs" style={{ color: 'var(--color-text-soft)' }}>Out of stock</p>
        </div>
      </div>

      <div className="mt-6 overflow-x-auto rounded-xl border border-gray-300">
        <table className="w-full min-w-[560px] text-left text-sm">
          <thead>
            <tr className="border-b border-gray-300" style={{ backgroundColor: 'var(--color-paper)' }}>
              <th className="px-4 py-3 font-semibold">Product</th>
              <th className="px-4 py-3 font-semibold">Category</th>
              <th className="px-4 py-3 font-semibold">Stock</th>
              <th className="px-4 py-3 font-semibold">Status</th>
            </tr>
          </thead>
          <tbody>
            {stock.map((p) => {
              const s = statusFor(p.stock)
              return (
                <tr key={p.id} className="border-b border-gray-200 last:border-0">
                  <td className="px-4 py-3 font-medium">{p.name}</td>
                  <td className="px-4 py-3 capitalize">{p.category}</td>
                  <td className="px-4 py-3">{p.stock}</td>
                  <td className="px-4 py-3">
                    <span className="rounded-full px-2 py-0.5 text-xs font-medium" style={{ backgroundColor: s.bg, color: s.color }}>{s.label}</span>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}