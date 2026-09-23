import { useEffect, useState } from 'react'
import { Plus, Trash2, Megaphone, Percent } from 'lucide-react'
import { getPromotions, savePromotions, getProducts } from './adminStore'

export default function MarketingPage() {
  const [promotions, setPromotions] = useState([])
  const [products, setProducts] = useState([])
  const [form, setForm] = useState({ title: '', discount: '', startDate: '', endDate: '' })

  useEffect(() => {
    setPromotions(getPromotions())
    setProducts(getProducts())
  }, [])

  const persist = (list) => {
    setPromotions(list)
    savePromotions(list)
  }

  const handleAdd = (e) => {
    e.preventDefault()
    if (!form.title.trim()) return
    persist([
      { id: `promo${Date.now()}`, title: form.title.trim(), discount: Number(form.discount) || 0, startDate: form.startDate, endDate: form.endDate, active: true },
      ...promotions,
    ])
    setForm({ title: '', discount: '', startDate: '', endDate: '' })
  }

  const toggleActive = (id) => persist(promotions.map((p) => (p.id === id ? { ...p, active: !p.active } : p)))
  const handleDelete = (id) => {
    if (!confirm('Delete this promotion?')) return
    persist(promotions.filter((p) => p.id !== id))
  }

  const deals = products.filter((p) => p.badge === 'Deal')

  return (
    <div>
      <h1 className="font-display text-xl font-semibold sm:text-2xl" style={{ color: 'var(--color-text)' }}>Marketing</h1>
      <p className="mt-1 text-sm" style={{ color: 'var(--color-text-soft)' }}>Manage promotions and see which products are currently marked as deals.</p>

      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
        <div className="rounded-xl border border-gray-300 p-4" style={{ backgroundColor: 'var(--color-paper-raised)' }}>
          <Megaphone className="h-5 w-5" style={{ color: 'var(--color-signal)' }} />
          <p className="mt-3 font-display text-2xl font-semibold" style={{ color: 'var(--color-text)' }}>{promotions.filter((p) => p.active).length}</p>
          <p className="mt-0.5 text-xs" style={{ color: 'var(--color-text-soft)' }}>Active promotions</p>
        </div>
        <div className="rounded-xl border border-gray-300 p-4" style={{ backgroundColor: 'var(--color-paper-raised)' }}>
          <Percent className="h-5 w-5" style={{ color: 'var(--color-signal)' }} />
          <p className="mt-3 font-display text-2xl font-semibold" style={{ color: 'var(--color-text)' }}>{deals.length}</p>
          <p className="mt-0.5 text-xs" style={{ color: 'var(--color-text-soft)' }}>Products marked as deals</p>
        </div>
      </div>

      <h2 className="mt-8 font-display text-base font-semibold sm:text-lg" style={{ color: 'var(--color-text)' }}>Promotions</h2>

      <form onSubmit={handleAdd} className="mt-3 grid gap-2 sm:grid-cols-5">
        <input value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} placeholder="Promotion title" className="rounded-md border border-gray-300 px-3 py-2 text-sm sm:col-span-2" />
        <input type="number" min="0" max="100" value={form.discount} onChange={(e) => setForm((f) => ({ ...f, discount: e.target.value }))} placeholder="Discount %" className="rounded-md border border-gray-300 px-3 py-2 text-sm" />
        <input type="date" value={form.startDate} onChange={(e) => setForm((f) => ({ ...f, startDate: e.target.value }))} className="rounded-md border border-gray-300 px-3 py-2 text-sm" />
        <input type="date" value={form.endDate} onChange={(e) => setForm((f) => ({ ...f, endDate: e.target.value }))} className="rounded-md border border-gray-300 px-3 py-2 text-sm" />
        <button type="submit" className="flex items-center justify-center gap-1.5 rounded-md px-3 py-2 text-sm font-medium text-white sm:col-span-5" style={{ backgroundColor: 'var(--color-signal)' }}>
          <Plus className="h-4 w-4" />
          Add promotion
        </button>
      </form>

      <div className="mt-4 overflow-x-auto rounded-xl border border-gray-300">
        <table className="w-full min-w-[560px] text-left text-sm">
          <thead>
            <tr className="border-b border-gray-300" style={{ backgroundColor: 'var(--color-paper)' }}>
              <th className="px-4 py-3 font-semibold">Promotion</th>
              <th className="px-4 py-3 font-semibold">Discount</th>
              <th className="px-4 py-3 font-semibold">Runs</th>
              <th className="px-4 py-3 font-semibold">Status</th>
              <th className="px-4 py-3 font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {promotions.map((p) => (
              <tr key={p.id} className="border-b border-gray-200 last:border-0">
                <td className="px-4 py-3 font-medium">{p.title}</td>
                <td className="px-4 py-3">{p.discount}%</td>
                <td className="px-4 py-3">{p.startDate || '—'} → {p.endDate || '—'}</td>
                <td className="px-4 py-3">
                  <button type="button" onClick={() => toggleActive(p.id)} className="rounded-full px-2 py-0.5 text-xs font-medium" style={{ backgroundColor: p.active ? '#DCFCE7' : '#F1F5F9', color: p.active ? '#16A34A' : '#64748B' }}>
                    {p.active ? 'Active' : 'Paused'}
                  </button>
                </td>
                <td className="px-4 py-3 text-right">
                  <button type="button" onClick={() => handleDelete(p.id)} aria-label="Delete">
                    <Trash2 className="h-4 w-4 text-red-500" />
                  </button>
                </td>
              </tr>
            ))}
            {promotions.length === 0 && (
              <tr><td colSpan={5} className="px-4 py-6 text-center text-xs" style={{ color: 'var(--color-text-soft)' }}>No promotions yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <h2 className="mt-8 font-display text-base font-semibold sm:text-lg" style={{ color: 'var(--color-text)' }}>Products currently marked as deals</h2>
      <ul className="mt-3 divide-y divide-gray-200 rounded-xl border border-gray-300">
        {deals.map((p) => (
          <li key={p.id} className="flex items-center justify-between px-4 py-3 text-sm">
            <span>{p.name}</span>
            <span style={{ color: 'var(--color-text-soft)' }}>{p.oldPrice ? `was Ksh ${p.oldPrice.toLocaleString()}` : ''}</span>
          </li>
        ))}
        {deals.length === 0 && (
          <li className="px-4 py-4 text-center text-xs" style={{ color: 'var(--color-text-soft)' }}>No products marked as deals. Set a product's badge to "Deal" on the Products page.</li>
        )}
      </ul>
    </div>
  )
}