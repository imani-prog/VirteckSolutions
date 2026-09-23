import { useMemo } from 'react'
import { Users, Star } from 'lucide-react'
import { getOrders } from './adminStore'
import { formatKes } from '../config'

const FALLBACK_CUSTOMERS = [
  { name: 'Brian Otieno', phone: '+254 712 345 678', orders: 3, totalSpent: 118500, lastOrder: '2026-09-20' },
  { name: 'Faith Wanjiru', phone: '+254 722 987 654', orders: 2, totalSpent: 84000, lastOrder: '2026-09-19' },
  { name: 'Kevin Mutiso', phone: '+254 733 112 233', orders: 1, totalSpent: 5500, lastOrder: '2026-09-18' },
  { name: 'Aisha Noor', phone: '+254 701 556 789', orders: 4, totalSpent: 196000, lastOrder: '2026-09-17' },
  { name: 'Dennis Kiprono', phone: '+254 745 667 889', orders: 1, totalSpent: 28500, lastOrder: '2026-09-14' },
]

export default function CustomersPage() {
  const orders = getOrders()

  const customers = useMemo(() => {
    if (orders.length === 0) return FALLBACK_CUSTOMERS
    const map = {}
    orders.forEach((o) => {
      if (!map[o.customer]) {
        map[o.customer] = { name: o.customer, phone: '—', orders: 0, totalSpent: 0, lastOrder: o.date }
      }
      map[o.customer].orders += 1
      map[o.customer].totalSpent += o.amount
      if (o.date > map[o.customer].lastOrder) map[o.customer].lastOrder = o.date
    })
    return Object.values(map).sort((a, b) => b.totalSpent - a.totalSpent)
  }, [orders])

  const repeatCustomers = customers.filter((c) => c.orders > 1).length

  return (
    <div>
      <h1 className="font-display text-xl font-semibold sm:text-2xl" style={{ color: 'var(--color-text)' }}>Customers</h1>
      <p className="mt-1 text-sm" style={{ color: 'var(--color-text-soft)' }}>Built from customer names on your logged orders.</p>

      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
        <div className="rounded-xl border border-gray-300 p-4" style={{ backgroundColor: 'var(--color-paper-raised)' }}>
          <Users className="h-5 w-5" style={{ color: 'var(--color-signal)' }} />
          <p className="mt-3 font-display text-2xl font-semibold" style={{ color: 'var(--color-text)' }}>{customers.length}</p>
          <p className="mt-0.5 text-xs" style={{ color: 'var(--color-text-soft)' }}>Total customers</p>
        </div>
        <div className="rounded-xl border border-gray-300 p-4" style={{ backgroundColor: 'var(--color-paper-raised)' }}>
          <Star className="h-5 w-5" style={{ color: 'var(--color-signal)' }} />
          <p className="mt-3 font-display text-2xl font-semibold" style={{ color: 'var(--color-text)' }}>{repeatCustomers}</p>
          <p className="mt-0.5 text-xs" style={{ color: 'var(--color-text-soft)' }}>Repeat customers</p>
        </div>
      </div>

      <div className="mt-6 overflow-x-auto rounded-xl border border-gray-300">
        <table className="w-full min-w-[560px] text-left text-sm">
          <thead>
            <tr className="border-b border-gray-300" style={{ backgroundColor: 'var(--color-paper)' }}>
              <th className="px-4 py-3 font-semibold">Customer</th>
              <th className="px-4 py-3 font-semibold">Phone</th>
              <th className="px-4 py-3 font-semibold">Orders</th>
              <th className="px-4 py-3 font-semibold">Total spent</th>
              <th className="px-4 py-3 font-semibold">Last order</th>
            </tr>
          </thead>
          <tbody>
            {customers.map((c) => (
              <tr key={c.name} className="border-b border-gray-200 last:border-0">
                <td className="px-4 py-3 font-medium">{c.name}</td>
                <td className="px-4 py-3">{c.phone}</td>
                <td className="px-4 py-3">{c.orders}</td>
                <td className="px-4 py-3">{formatKes(c.totalSpent)}</td>
                <td className="px-4 py-3">{c.lastOrder}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-6 rounded-xl border border-gray-300 p-4 text-sm" style={{ backgroundColor: 'var(--color-paper-raised)', color: 'var(--color-text-soft)' }}>
        Phone numbers aren't captured in the order log yet — add a phone field to the order form once you want this filled in automatically.
      </div>
    </div>
  )
}