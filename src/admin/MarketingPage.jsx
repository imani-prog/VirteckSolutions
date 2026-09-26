import { useEffect, useMemo, useState } from 'react'
import {
  Plus,
  Trash2,
  Pencil,
  X,
  Search,
  Megaphone,
  Percent,
  Tag,
  Sparkles,
  ChevronUp,
  ChevronDown,
} from 'lucide-react'
import { getPromotions, savePromotions, getProducts, saveProducts } from './adminStore'
import { formatKes } from '../config'

const PROMO_STATUS_STYLES = {
  Active: { bg: '#DCFCE7', color: '#16A34A' },
  Scheduled: { bg: '#DBEAFE', color: '#1D4ED8' },
  Expired: { bg: '#FEE2E2', color: '#DC2626' },
  Paused: { bg: '#F1F5F9', color: '#64748B' },
}

const PROMO_STATUS_FILTERS = ['all', 'Active', 'Scheduled', 'Expired', 'Paused']

function todayISO() {
  return new Date().toISOString().slice(0, 10)
}

function getPromoStatus(promo, today) {
  if (!promo.active) return 'Paused'
  if (promo.endDate && promo.endDate < today) return 'Expired'
  if (promo.startDate && promo.startDate > today) return 'Scheduled'
  return 'Active'
}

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
        className="relative z-10 max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl border border-gray-300 shadow-xl"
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

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="shrink-0 rounded-md p-1.5 hover:bg-gray-100"
          >
            <X className="h-4 w-4" style={{ color: 'var(--color-text-soft)' }} />
          </button>
        </div>

        <div className="p-5">{children}</div>
      </div>
    </div>
  )
}

function ModalActions({ onCancel, submitText }) {
  return (
    <div className="mt-5 flex flex-col-reverse gap-2 border-t border-gray-200 pt-4 sm:flex-row sm:justify-end">
      <button
        type="button"
        onClick={onCancel}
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
        {submitText}
      </button>
    </div>
  )
}

function Field({ label, children }) {
  return (
    <label className="block min-w-0">
      <span className="text-xs font-semibold" style={{ color: 'var(--color-text-soft)' }}>
        {label}
      </span>
      {children}
    </label>
  )
}

export default function MarketingPage() {
  const [promotions, setPromotions] = useState([])
  const [products, setProducts] = useState([])

  /* ------------------------------------------------------------
   * Promotions state
   * ------------------------------------------------------------ */
  const [promoQuery, setPromoQuery] = useState('')
  const [promoStatusFilter, setPromoStatusFilter] = useState('all')
  const [promoSort, setPromoSort] = useState({ key: 'startDate', direction: 'desc' })
  const [promoModal, setPromoModal] = useState(null) // null | 'add' | 'edit'
  const [promoForm, setPromoForm] = useState({ title: '', discount: '', startDate: '', endDate: '' })
  const [editingPromoId, setEditingPromoId] = useState(null)

  /* ------------------------------------------------------------
   * Deals (product-linked) state
   * ------------------------------------------------------------ */
  const [dealQuery, setDealQuery] = useState('')
  const [dealModal, setDealModal] = useState(null) // null | 'add' | 'edit'
  const [dealForm, setDealForm] = useState({ productId: '', discount: '' })
  const [editingDealProductId, setEditingDealProductId] = useState(null)

  useEffect(() => {
    setPromotions(getPromotions())
    setProducts(getProducts())
  }, [])

  const persistPromotions = (list) => {
    setPromotions(list)
    savePromotions(list)
  }

  const persistProducts = (list) => {
    setProducts(list)
    saveProducts(list)
  }

  const today = todayISO()

  /* ------------------------------------------------------------
   * Deals derived from products
   * ------------------------------------------------------------ */
  const deals = useMemo(() => products.filter((p) => p.badge === 'Deal'), [products])
  const nonDealProducts = useMemo(() => products.filter((p) => p.badge !== 'Deal'), [products])

  const filteredDeals = useMemo(() => {
    const q = dealQuery.trim().toLowerCase()
    if (!q) return deals
    return deals.filter((p) => [p.name, p.brand, p.category].filter(Boolean).join(' ').toLowerCase().includes(q))
  }, [deals, dealQuery])

  /* ------------------------------------------------------------
   * Stats
   * ------------------------------------------------------------ */
  const stats = useMemo(() => {
    const activePromos = promotions.filter((p) => getPromoStatus(p, today) === 'Active').length

    const totalSavings = deals.reduce((sum, p) => {
      const original = p.oldPrice ?? p.price
      return sum + Math.max(original - p.price, 0)
    }, 0)

    const avgDiscount = deals.length
      ? Math.round(
          deals.reduce((sum, p) => {
            const original = p.oldPrice ?? p.price
            return sum + (original > 0 ? ((original - p.price) / original) * 100 : 0)
          }, 0) / deals.length,
        )
      : 0

    return { activePromos, dealCount: deals.length, totalSavings, avgDiscount }
  }, [promotions, deals, today])

  /* ------------------------------------------------------------
   * Promotions: filtering + sorting
   * ------------------------------------------------------------ */
  const filteredPromotions = useMemo(() => {
    const q = promoQuery.trim().toLowerCase()

    let list = promotions.filter((p) => {
      if (promoStatusFilter !== 'all' && getPromoStatus(p, today) !== promoStatusFilter) return false
      if (!q) return true
      return p.title.toLowerCase().includes(q)
    })

    list = [...list].sort((a, b) => {
      let aVal
      let bVal

      if (promoSort.key === 'discount') {
        aVal = a.discount
        bVal = b.discount
      } else {
        aVal = String(a[promoSort.key] || '').toLowerCase()
        bVal = String(b[promoSort.key] || '').toLowerCase()
      }

      if (aVal < bVal) return promoSort.direction === 'asc' ? -1 : 1
      if (aVal > bVal) return promoSort.direction === 'asc' ? 1 : -1
      return 0
    })

    return list
  }, [promotions, promoQuery, promoStatusFilter, promoSort, today])

  const togglePromoSort = (key) => {
    setPromoSort((current) =>
      current.key === key
        ? { key, direction: current.direction === 'asc' ? 'desc' : 'asc' }
        : { key, direction: 'asc' },
    )
  }

  const PromoSortHeader = ({ label, sortKey }) => (
    <th
      className="cursor-pointer select-none px-3 py-2.5 text-left font-semibold text-gray-500"
      onClick={() => togglePromoSort(sortKey)}
    >
      <span className="inline-flex items-center gap-1">
        {label}
        {promoSort.key === sortKey &&
          (promoSort.direction === 'asc' ? (
            <ChevronUp className="h-3 w-3" />
          ) : (
            <ChevronDown className="h-3 w-3" />
          ))}
      </span>
    </th>
  )

  /* ------------------------------------------------------------
   * Promotion CRUD
   * ------------------------------------------------------------ */
  const openAddPromo = () => {
    setPromoForm({ title: '', discount: '', startDate: '', endDate: '' })
    setEditingPromoId(null)
    setPromoModal('add')
  }

  const openEditPromo = (promo) => {
    setPromoForm({
      title: promo.title,
      discount: promo.discount,
      startDate: promo.startDate || '',
      endDate: promo.endDate || '',
    })
    setEditingPromoId(promo.id)
    setPromoModal('edit')
  }

  const closePromoModal = () => {
    setPromoModal(null)
    setEditingPromoId(null)
  }

  const handlePromoSubmit = (e) => {
    e.preventDefault()
    if (!promoForm.title.trim()) return

    if (promoModal === 'edit' && editingPromoId) {
      persistPromotions(
        promotions.map((p) =>
          p.id === editingPromoId
            ? {
                ...p,
                title: promoForm.title.trim(),
                discount: Number(promoForm.discount) || 0,
                startDate: promoForm.startDate,
                endDate: promoForm.endDate,
              }
            : p,
        ),
      )
    } else {
      persistPromotions([
        {
          id: `promo${Date.now()}`,
          title: promoForm.title.trim(),
          discount: Number(promoForm.discount) || 0,
          startDate: promoForm.startDate,
          endDate: promoForm.endDate,
          active: true,
        },
        ...promotions,
      ])
    }

    closePromoModal()
  }

  const togglePromoActive = (id) =>
    persistPromotions(promotions.map((p) => (p.id === id ? { ...p, active: !p.active } : p)))

  const handleDeletePromo = (id) => {
    if (!confirm('Delete this promotion?')) return
    persistPromotions(promotions.filter((p) => p.id !== id))
  }

  /* ------------------------------------------------------------
   * Deal CRUD — tied to a real product
   * ------------------------------------------------------------ */
  const openAddDeal = () => {
    setDealForm({ productId: '', discount: '' })
    setEditingDealProductId(null)
    setDealModal('add')
  }

  const openEditDeal = (product) => {
    const original = product.oldPrice ?? product.price
    const discount = original > 0 ? Math.round(((original - product.price) / original) * 100) : 0

    setDealForm({ productId: product.id, discount: String(discount) })
    setEditingDealProductId(product.id)
    setDealModal('edit')
  }

  const closeDealModal = () => {
    setDealModal(null)
    setEditingDealProductId(null)
  }

  const handleDealSubmit = (e) => {
    e.preventDefault()

    const discountPct = Math.min(Math.max(Number(dealForm.discount) || 0, 0), 99)

    if (dealModal === 'edit' && editingDealProductId) {
      persistProducts(
        products.map((p) => {
          if (p.id !== editingDealProductId) return p
          const original = p.oldPrice ?? p.price
          const newPrice = Math.round(original * (1 - discountPct / 100))
          return { ...p, oldPrice: original, price: newPrice, badge: 'Deal' }
        }),
      )
    } else {
      if (!dealForm.productId) return

      persistProducts(
        products.map((p) => {
          if (p.id !== dealForm.productId) return p
          const original = p.price
          const newPrice = Math.round(original * (1 - discountPct / 100))
          return { ...p, oldPrice: original, price: newPrice, badge: 'Deal' }
        }),
      )
    }

    closeDealModal()
  }

  const handleRemoveDeal = (product) => {
    if (!confirm(`Remove "${product.name}" from deals?`)) return

    persistProducts(
      products.map((p) => {
        if (p.id !== product.id) return p
        const restoredPrice = p.oldPrice ?? p.price
        const { oldPrice, ...rest } = p
        return { ...rest, price: restoredPrice, badge: undefined }
      }),
    )
  }

  return (
    <div>
      <h1 className="text-xl font-semibold sm:text-2xl" style={{ color: 'var(--color-text)' }}>
        Marketing
      </h1>
      <p className="mt-1 text-sm" style={{ color: 'var(--color-text-soft)' }}>
        Manage promotions and deal pricing across your product catalog.
      </p>

      {/* Stat cards */}
      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard
          icon={Megaphone}
          iconClassName="text-[color:var(--color-signal)]"
          value={stats.activePromos}
          label="Active promotions"
        />
        <StatCard icon={Tag} iconClassName="text-blue-600" value={stats.dealCount} label="Products on deal" />
        <StatCard icon={Percent} iconClassName="text-amber-600" value={`${stats.avgDiscount}%`} label="Avg. discount" />
        <StatCard
          icon={Sparkles}
          iconClassName="text-green-600"
          value={formatKes(stats.totalSavings)}
          label="Total savings offered"
        />
      </div>

      {/* ------------------------------------------------------------
          Promotions
      ------------------------------------------------------------ */}
      <div className="mt-8 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-semibold sm:text-lg" style={{ color: 'var(--color-text)' }}>
          Promotions
        </h2>

        <button
          type="button"
          onClick={openAddPromo}
          className="flex items-center gap-1.5 rounded-md px-3 py-2 text-sm font-medium text-white transition-opacity hover:opacity-90"
          style={{ backgroundColor: 'var(--color-signal)' }}
        >
          <Plus className="h-4 w-4" />
          Add promotion
        </button>
      </div>

      <div className="mt-3 flex flex-col gap-2.5 sm:flex-row sm:items-center">
        <div className="relative flex-1 sm:max-w-xs">
          <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gray-400" />
          <input
            type="search"
            value={promoQuery}
            onChange={(e) => setPromoQuery(e.target.value)}
            placeholder="Search promotions..."
            className="h-9 w-full rounded-md border border-gray-200 bg-transparent pl-8 pr-3 text-xs outline-none transition-colors focus:border-orange-500"
            style={{ color: 'var(--color-text)' }}
          />
        </div>

        <select
          value={promoStatusFilter}
          onChange={(e) => setPromoStatusFilter(e.target.value)}
          className="h-9 rounded-md border border-gray-200 bg-transparent px-2.5 text-xs outline-none focus:border-orange-500"
          style={{ color: 'var(--color-text)' }}
        >
          {PROMO_STATUS_FILTERS.map((s) => (
            <option key={s} value={s}>
              {s === 'all' ? 'All statuses' : s}
            </option>
          ))}
        </select>

        <span className="ml-auto text-[11px] text-gray-400">
          {filteredPromotions.length} of {promotions.length} promotions
        </span>
      </div>

      <div className="mt-3 overflow-x-auto rounded-lg border border-gray-200">
        <table className="w-full min-w-140 text-left text-xs">
          <thead>
            <tr className="border-b border-gray-200" style={{ backgroundColor: 'var(--color-gray-100)' }}>
              <PromoSortHeader label="Promotion" sortKey="title" />
              <PromoSortHeader label="Discount" sortKey="discount" />
              <th className="px-3 py-2.5 font-semibold text-gray-500">Runs</th>
              <th className="px-3 py-2.5 font-semibold text-gray-500">Status</th>
              <th className="px-3 py-2.5 text-right font-semibold text-gray-500">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredPromotions.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-3 py-8 text-center">
                  <Megaphone className="mx-auto mb-2 h-6 w-6 text-gray-300" />
                  <p className="text-xs font-medium text-gray-600">No promotions found</p>
                  <p className="mt-0.5 text-[11px] text-gray-400">
                    {promotions.length === 0 ? 'Add your first promotion to get started' : 'Try adjusting your search or filters'}
                  </p>
                </td>
              </tr>
            ) : (
              filteredPromotions.map((p) => {
                const status = getPromoStatus(p, today)
                const style = PROMO_STATUS_STYLES[status]

                return (
                  <tr key={p.id} className="border-b border-gray-100 last:border-0 hover:bg-gray-50/60">
                    <td className="px-3 py-2 font-medium" style={{ color: 'var(--color-text)' }}>
                      {p.title}
                    </td>
                    <td className="px-3 py-2 text-gray-600">{p.discount}%</td>
                    <td className="px-3 py-2 text-gray-500">
                      {p.startDate || '—'} → {p.endDate || '—'}
                    </td>
                    <td className="px-3 py-2">
                      <button
                        type="button"
                        onClick={() => togglePromoActive(p.id)}
                        className="rounded-full px-2 py-0.5 text-[10px] font-medium"
                        style={{ backgroundColor: style.bg, color: style.color }}
                        title={p.active ? 'Click to pause' : 'Click to reactivate'}
                      >
                        {status}
                      </button>
                    </td>
                    <td className="px-3 py-2">
                      <div className="flex items-center justify-end gap-2.5">
                        <button type="button" onClick={() => openEditPromo(p)} aria-label="Edit promotion">
                          <Pencil className="h-3.5 w-3.5" style={{ color: 'var(--color-signal)' }} />
                        </button>
                        <button type="button" onClick={() => handleDeletePromo(p.id)} aria-label="Delete promotion">
                          <Trash2 className="h-3.5 w-3.5 text-red-500" />
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>

      {/* ------------------------------------------------------------
          Deals — linked to real products
      ------------------------------------------------------------ */}
      <div className="mt-8 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-semibold sm:text-lg" style={{ color: 'var(--color-text)' }}>
          Products on deal
        </h2>

        <button
          type="button"
          onClick={openAddDeal}
          disabled={nonDealProducts.length === 0}
          className="flex items-center gap-1.5 rounded-md px-3 py-2 text-sm font-medium text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
          style={{ backgroundColor: 'var(--color-signal)' }}
        >
          <Plus className="h-4 w-4" />
          Add deal
        </button>
      </div>

      <div className="mt-3 flex flex-col gap-2.5 sm:flex-row sm:items-center">
        <div className="relative flex-1 sm:max-w-xs">
          <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gray-400" />
          <input
            type="search"
            value={dealQuery}
            onChange={(e) => setDealQuery(e.target.value)}
            placeholder="Search deals..."
            className="h-9 w-full rounded-md border border-gray-200 bg-transparent pl-8 pr-3 text-xs outline-none transition-colors focus:border-orange-500"
            style={{ color: 'var(--color-text)' }}
          />
        </div>

        <span className="ml-auto text-[11px] text-gray-400">
          {filteredDeals.length} of {deals.length} deals
        </span>
      </div>

      <div className="mt-3 overflow-x-auto rounded-lg border border-gray-200">
        <table className="w-full min-w-140 text-left text-xs">
          <thead>
            <tr className="border-b border-gray-200" style={{ backgroundColor: 'var(--color-gray-100)' }}>
              <th className="px-3 py-2.5 font-semibold text-gray-500">Product</th>
              <th className="px-3 py-2.5 font-semibold text-gray-500">Category</th>
              <th className="px-3 py-2.5 text-right font-semibold text-gray-500">Was</th>
              <th className="px-3 py-2.5 text-right font-semibold text-gray-500">Now</th>
              <th className="px-3 py-2.5 text-right font-semibold text-gray-500">Discount</th>
              <th className="px-3 py-2.5 text-right font-semibold text-gray-500">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredDeals.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-3 py-8 text-center">
                  <Tag className="mx-auto mb-2 h-6 w-6 text-gray-300" />
                  <p className="text-xs font-medium text-gray-600">No products on deal</p>
                  <p className="mt-0.5 text-[11px] text-gray-400">
                    {deals.length === 0
                      ? 'Add a deal above to discount a product from your catalog'
                      : 'Try a different search'}
                  </p>
                </td>
              </tr>
            ) : (
              filteredDeals.map((p) => {
                const original = p.oldPrice ?? p.price
                const discountPct = original > 0 ? Math.round(((original - p.price) / original) * 100) : 0

                return (
                  <tr key={p.id} className="border-b border-gray-100 last:border-0 hover:bg-gray-50/60">
                    <td className="px-3 py-2 font-medium" style={{ color: 'var(--color-text)' }}>
                      {p.name}
                    </td>
                    <td className="px-3 py-2 capitalize text-gray-600">{p.category || '—'}</td>
                    <td className="px-3 py-2 text-right text-gray-400 line-through">{formatKes(original)}</td>
                    <td className="px-3 py-2 text-right font-medium" style={{ color: 'var(--color-text)' }}>
                      {formatKes(p.price)}
                    </td>
                    <td className="px-3 py-2 text-right">
                      <span className="rounded-full bg-red-50 px-2 py-0.5 text-[10px] font-medium text-red-600">
                        -{discountPct}%
                      </span>
                    </td>
                    <td className="px-3 py-2">
                      <div className="flex items-center justify-end gap-2.5">
                        <button type="button" onClick={() => openEditDeal(p)} aria-label="Edit deal">
                          <Pencil className="h-3.5 w-3.5" style={{ color: 'var(--color-signal)' }} />
                        </button>
                        <button type="button" onClick={() => handleRemoveDeal(p)} aria-label="Remove deal">
                          <Trash2 className="h-3.5 w-3.5 text-red-500" />
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Promotion modal (add/edit) */}
      {promoModal && (
        <Modal
          title={promoModal === 'edit' ? 'Edit promotion' : 'Add promotion'}
          description={
            promoModal === 'edit' ? 'Update this promotion\'s details.' : 'Create a new site-wide promotion.'
          }
          onClose={closePromoModal}
        >
          <form onSubmit={handlePromoSubmit}>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Promotion title">
                <input
                  autoFocus
                  value={promoForm.title}
                  onChange={(e) => setPromoForm((f) => ({ ...f, title: e.target.value }))}
                  placeholder="e.g. September Clearance"
                  className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none"
                />
              </Field>

              <Field label="Discount %">
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={promoForm.discount}
                  onChange={(e) => setPromoForm((f) => ({ ...f, discount: e.target.value }))}
                  placeholder="0"
                  className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none"
                />
              </Field>

              <Field label="Start date">
                <input
                  type="date"
                  value={promoForm.startDate}
                  onChange={(e) => setPromoForm((f) => ({ ...f, startDate: e.target.value }))}
                  className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none"
                />
              </Field>

              <Field label="End date">
                <input
                  type="date"
                  value={promoForm.endDate}
                  onChange={(e) => setPromoForm((f) => ({ ...f, endDate: e.target.value }))}
                  className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none"
                />
              </Field>
            </div>

            <ModalActions onCancel={closePromoModal} submitText={promoModal === 'edit' ? 'Save changes' : 'Add promotion'} />
          </form>
        </Modal>
      )}

      {/* Deal modal (add/edit) */}
      {dealModal && (
        <Modal
          title={dealModal === 'edit' ? 'Edit deal' : 'Add deal'}
          description={
            dealModal === 'edit'
              ? 'Adjust the discount for this product.'
              : 'Pick a product from your catalog and set a discount to mark it as a deal.'
          }
          onClose={closeDealModal}
        >
          <form onSubmit={handleDealSubmit}>
            <div className="grid grid-cols-1 gap-4">
              {dealModal === 'add' ? (
                <Field label="Product">
                  <select
                    autoFocus
                    value={dealForm.productId}
                    onChange={(e) => setDealForm((f) => ({ ...f, productId: e.target.value }))}
                    className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none"
                  >
                    <option value="">Select a product…</option>
                    {nonDealProducts.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} — {formatKes(p.price)}
                      </option>
                    ))}
                  </select>
                </Field>
              ) : (
                <Field label="Product">
                  <p
                    className="mt-1 rounded-md border border-gray-200 bg-gray-50 px-3 py-2 text-sm"
                    style={{ color: 'var(--color-text)' }}
                  >
                    {products.find((p) => p.id === editingDealProductId)?.name}
                  </p>
                </Field>
              )}

              <Field label="Discount %">
                <input
                  type="number"
                  min="0"
                  max="99"
                  value={dealForm.discount}
                  onChange={(e) => setDealForm((f) => ({ ...f, discount: e.target.value }))}
                  placeholder="e.g. 15"
                  className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none"
                />
              </Field>

              {(dealForm.productId || editingDealProductId) && dealForm.discount && (
                <div
                  className="rounded-md border border-gray-200 px-3 py-2.5 text-xs"
                  style={{ backgroundColor: 'var(--color-paper)' }}
                >
                  {(() => {
                    const product = products.find(
                      (p) => p.id === (dealModal === 'edit' ? editingDealProductId : dealForm.productId),
                    )
                    if (!product) return null
                    const original = product.oldPrice ?? product.price
                    const pct = Math.min(Math.max(Number(dealForm.discount) || 0, 0), 99)
                    const newPrice = Math.round(original * (1 - pct / 100))
                    return (
                      <span style={{ color: 'var(--color-text-soft)' }}>
                        Price will change from{' '}
                        <span className="font-medium line-through" style={{ color: 'var(--color-text)' }}>
                          {formatKes(original)}
                        </span>{' '}
                        to{' '}
                        <span className="font-semibold" style={{ color: 'var(--color-signal)' }}>
                          {formatKes(newPrice)}
                        </span>
                      </span>
                    )
                  })()}
                </div>
              )}
            </div>

            <ModalActions onCancel={closeDealModal} submitText={dealModal === 'edit' ? 'Save changes' : 'Add deal'} />
          </form>
        </Modal>
      )}
    </div>
  )
}