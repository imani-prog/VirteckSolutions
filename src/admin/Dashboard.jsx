import { Package, Tags, ClipboardList, Percent } from 'lucide-react'
import { getProducts, getCategories, getOrders } from './adminStore'

export default function Dashboard() {
  const products = getProducts()
  const categories = getCategories()
  const orders = getOrders()
  const deals = products.filter((p) => p.badge === 'Deal').length

  const stats = [
    { label: 'Total products', value: products.length, icon: Package },
    { label: 'Categories', value: categories.length, icon: Tags },
    { label: 'Active deals', value: deals, icon: Percent },
    { label: 'Logged orders', value: orders.length, icon: ClipboardList },
  ]

  return (
    <div>
      <h1 className="font-display text-xl font-semibold sm:text-2xl" style={{ color: 'var(--color-text)' }}>
        Dashboard
      </h1>
      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
        {stats.map(({ label, value, icon: Icon }) => (
          <div key={label} className="rounded-xl border border-gray-300 p-4" style={{ backgroundColor: 'var(--color-paper-raised)' }}>
            <Icon className="h-5 w-5" style={{ color: 'var(--color-signal)' }} />
            <p className="mt-3 font-display text-2xl font-semibold" style={{ color: 'var(--color-text)' }}>{value}</p>
            <p className="mt-0.5 text-xs" style={{ color: 'var(--color-text-soft)' }}>{label}</p>
          </div>
        ))}
      </div>

      <div
        className="mt-8 rounded-xl border border-gray-300 p-4 text-sm"
        style={{ backgroundColor: 'var(--color-paper-raised)', color: 'var(--color-text-soft)' }}
      >
        Data here is stored in this browser only (no backend yet). Changes won't sync across devices until the backend is connected.
      </div>
    </div>
  )
}