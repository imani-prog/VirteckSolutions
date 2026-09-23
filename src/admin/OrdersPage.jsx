import { useEffect, useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { getOrders, saveOrders } from './adminStore'
import { formatKes } from '../config'

const STATUSES = ['Pending', 'Confirmed', 'Delivered', 'Cancelled']

export default function OrdersPage() {
  const [orders, setOrders] = useState([])
  const [form, setForm] = useState({ customer: '', product: '', amount: '', status: 'Pending' })

  useEffect(() => {
    setOrders(getOrders())
  }, [])

  const persist = (list) => {
    setOrders(list)
    saveOrders(list)
  }

  const handleAdd = (e) => {
    e.preventDefault()
    if (!form.customer.trim() || !form.product.trim()) return
    persist([
      {
        id: `o${Date.now()}`,
        customer: form.customer.trim(),
        product: form.product.trim(),
        amount: Number(form.amount) || 0,
        status: form.status,
        date: new Date().toISOString().slice(0, 10),
      },
      ...orders,
    ])
    setForm({ customer: '', product: '', amount: '', status: 'Pending' })
  }

  const updateStatus = (id, status) => persist(orders.map((o) => (o.id === id ? { ...o, status } : o)))
  const handleDelete = (id) => {
    if (!confirm('Delete this order?')) return
    persist(orders.filter((o) => o.id !== id))
  }

  return (
    <div>
      <h1 className="font-display text-xl font-semibold sm:text-2xl" style={{ color: 'var(--color-text)' }}>Orders</h1>
      <p className="mt-1 text-xs" style={{ color: 'var(--color-text-soft)' }}>
        Orders come in through WhatsApp. Log them here to keep a record until the backend exists.
      </p>

      <form onSubmit={handleAdd} className="mt-5 grid gap-2 sm:grid-cols-4">
        <input value={form.customer} onChange={(e) => setForm((f) => ({ ...f, customer: e.target.value }))} placeholder="Customer name" className="rounded-md border border-gray-300 px-3 py-2 text-sm" />
        <input value={form.product} onChange={(e) => setForm((f) => ({ ...f, product: e.target.value }))} placeholder="Product" className="rounded-md border border-gray-300 px-3 py-2 text-sm" />
        <input type="number" min="0" value={form.amount} onChange={(e) => setForm((f) => ({ ...f, amount: e.target.value }))} placeholder="Amount (Ksh)" className="rounded-md border border-gray-300 px-3 py-2 text-sm" />
        <button type="submit" className="flex items-center justify-center gap-1.5 rounded-md px-3 py-2 text-sm font-medium text-white" style={{ backgroundColor: 'var(--color-signal)' }}>
          <Plus className="h-4 w-4" />
          Log order
        </button>
      </form>

      <div className="mt-5 overflow-x-auto rounded-xl border border-gray-300">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead>
            <tr className="border-b border-gray-300" style={{ backgroundColor: 'var(--color-paper)' }}>
              <th className="px-4 py-3 font-semibold">Customer</th>
              <th className="px-4 py-3 font-semibold">Product</th>
              <th className="px-4 py-3 font-semibold">Amount</th>
              <th className="px-4 py-3 font-semibold">Date</th>
              <th className="px-4 py-3 font-semibold">Status</th>
              <th className="px-4 py-3 font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id} className="border-b border-gray-200 last:border-0">
                <td className="px-4 py-3">{o.customer}</td>
                <td className="px-4 py-3">{o.product}</td>
                <td className="px-4 py-3">{formatKes(o.amount)}</td>
                <td className="px-4 py-3">{o.date}</td>
                <td className="px-4 py-3">
                  <select value={o.status} onChange={(e) => updateStatus(o.id, e.target.value)} className="rounded-md border border-gray-300 px-2 py-1 text-xs">
                    {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </td>
                <td className="px-4 py-3 text-right">
                  <button type="button" onClick={() => handleDelete(o.id)} aria-label="Delete">
                    <Trash2 className="h-4 w-4 text-red-500" />
                  </button>
                </td>
              </tr>
            ))}
            {orders.length === 0 && (
              <tr><td colSpan={6} className="px-4 py-6 text-center text-xs" style={{ color: 'var(--color-text-soft)' }}>No orders logged yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}