import { useEffect, useMemo, useState } from 'react'
import {
  Plus,
  Trash2,
  Eye,
  Pencil,
  X,
  Search,
  ChevronUp,
  ChevronDown,
  ClipboardList,
  Clock3,
  CheckCircle2,
  BarChart3,
  Wallet,
  XCircle,
  ArrowLeft,
  Save,
} from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { getOrders, saveOrders } from './adminStore'
import { orders as seedOrders } from '../data/orders'
import Pagination, { usePagination } from './Pagination'
import ConfirmDialog from '../components/ConfirmDialog'
import { useStatus } from '../components/status/StatusContext'

import { products } from '../data/products'
import { formatKes } from '../config'



const STATUSES = ['Pending', 'Confirmed', 'Delivered', 'Cancelled']

const STATUS_FILTERS = ['all', ...STATUSES]

const STATUS_STYLES = {
  Pending: { bg: '#FEF3C7', color: '#B45309' },
  Confirmed: { bg: '#DBEAFE', color: '#1D4ED8' },
  Delivered: { bg: '#DCFCE7', color: '#16A34A' },
  Cancelled: { bg: '#FEE2E2', color: '#DC2626' },
}

const orderInputClass = 'mt-1 w-full rounded-md border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-orange-500 focus:ring-0'

function StatCard({ icon: Icon, iconClassName, value, label, detail }) {
  return (
    <div className="flex min-w-0 items-center gap-2.5 rounded-lg border border-gray-200 px-3 py-2.5" style={{ backgroundColor: 'var(--color-paper-raised)' }}>
      <Icon className={`h-4 w-4 shrink-0 ${iconClassName}`} />
      <div className="min-w-0">
        <div className="flex items-baseline gap-2">
          <p className="truncate text-lg font-semibold leading-none" style={{ color: 'var(--color-text)' }}>{value}</p>
          <p className="truncate text-[11px]" style={{ color: 'var(--color-text-soft)' }}>{label}</p>
        </div>
        {detail && <p className="mt-1 truncate text-[10px] text-gray-400">{detail}</p>}
      </div>
    </div>
  )
}

function StatusSelect({ value, onChange, compact = false }) {
  const style = STATUS_STYLES[value] || { bg: '#F3F4F6', color: '#374151' }

  return (
    <select
      value={value}
      onChange={onChange}
      className={`rounded-full border-0 font-medium outline-none ${
        compact ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-1.5 text-xs'
        } focus:border-orange-500 focus:outline-none focus:ring-0`}
      style={{ backgroundColor: style.bg, color: style.color }}
    >
      {STATUSES.map((s) => (
        <option key={s} value={s} style={{ backgroundColor: '#fff', color: '#111827' }}>
          {s}
        </option>
      ))}
    </select>
  )
}

export default function OrdersPage() {
  const { showSuccess, showError } = useStatus()
  const navigate = useNavigate()
  const [orders, setOrders] = useState([])
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [sort, setSort] = useState({ key: 'date', direction: 'desc' })

  const [form, setForm] = useState({
    customer: '',
    productId: '',
    product: '',
    amount: '',
    status: 'Pending',
    notes: '',
  })

  const [modal, setModal] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)

  useEffect(() => {
    const existingOrders = getOrders()

    if (existingOrders.length === 0) {
      // Use mock orders from Orders.js if no orders exist in storage
      saveOrders(seedOrders)
      setOrders(seedOrders)
    } else {
      setOrders(existingOrders)
    }
  }, [])

  const persist = (list) => {
    setOrders(list)
    saveOrders(list)
  }

  /* ------------------------------------------------------------
   * Stats
   * ------------------------------------------------------------ */
  const stats = useMemo(() => {
    const pending = orders.filter((o) => o.status === 'Pending').length
    const delivered = orders.filter((o) => o.status === 'Delivered').length
    const cancelled = orders.filter((o) => o.status === 'Cancelled').length
    const revenue = orders
      .filter((o) => o.status !== 'Cancelled')
      .reduce((sum, o) => sum + (Number(o.amount) || 0), 0)
    const confirmed = orders.filter((o) => o.status === 'Confirmed').length
    const revenueOrders = orders.filter((o) => o.status !== 'Cancelled').length
    const averageValue = revenueOrders ? revenue / revenueOrders : 0

    return { total: orders.length, pending, delivered, cancelled, confirmed, revenue, averageValue }
  }, [orders])

  /* ------------------------------------------------------------
   * Filtering + sorting
   * ------------------------------------------------------------ */
  const filteredOrders = useMemo(() => {
    const query = search.trim().toLowerCase()

    let list = orders.filter((o) => {
      if (statusFilter !== 'all' && o.status !== statusFilter) return false
      if (!query) return true

      return [o.id, o.customer, o.product, o.status, o.date, o.notes || ''].some((value) =>
        String(value).toLowerCase().includes(query),
      )
    })

    list = [...list].sort((a, b) => {
      let aVal
      let bVal

      if (sort.key === 'amount') {
        aVal = Number(a.amount) || 0
        bVal = Number(b.amount) || 0
      } else {
        aVal = String(a[sort.key] || '').toLowerCase()
        bVal = String(b[sort.key] || '').toLowerCase()
      }

      if (aVal < bVal) return sort.direction === 'asc' ? -1 : 1
      if (aVal > bVal) return sort.direction === 'asc' ? 1 : -1
      return 0
    })

    return list
  }, [orders, search, statusFilter, sort])
  const pagination = usePagination(filteredOrders, 10)

  const toggleSort = (key) => {
    setSort((current) =>
      current.key === key
        ? { key, direction: current.direction === 'asc' ? 'desc' : 'asc' }
        : { key, direction: 'asc' },
    )
  }

  const SortHeader = ({ label, sortKey, align = 'left', className = '' }) => (
    <th
      className={`cursor-pointer select-none px-2 py-2 font-semibold text-gray-500 ${className} ${
        align === 'right' ? 'text-right' : 'text-left'
      }`}
      onClick={() => toggleSort(sortKey)}
    >
      <span className={`inline-flex items-center gap-1 ${align === 'right' ? 'flex-row-reverse' : ''}`}>
        {label}
        {sort.key === sortKey &&
          (sort.direction === 'asc' ? (
            <ChevronUp className="h-3 w-3" />
          ) : (
            <ChevronDown className="h-3 w-3" />
          ))}
      </span>
    </th>
  )

  const hasActiveFilters = search.trim() || statusFilter !== 'all'

  const clearFilters = () => {
    setSearch('')
    setStatusFilter('all')
  }

  /* ------------------------------------------------------------
   * CRUD handlers
   * ------------------------------------------------------------ */
  const handleAdd = (e) => {
    e.preventDefault()

    if (!form.customer.trim() || !form.productId) {
      showError('Customer name and product are required')
      return
    }

    // Find the product to get its name and price
    const selectedProduct = products.find((p) => p.id === form.productId)
    
    if (!selectedProduct) {
      showError('Select a valid product')
      return
    }

    persist([
      {
        id: `o${Date.now()}`,
        customer: form.customer.trim(),
        productId: form.productId,
        product: selectedProduct.name,
        amount: Number(form.amount) || selectedProduct.price,
        status: form.status,
        date: new Date().toISOString().slice(0, 10),
        notes: form.notes.trim(),
      },
      ...orders,
    ])

    setForm({
      customer: '',
      productId: '',
      product: '',
      amount: '',
      status: 'Pending',
      notes: '',
    })

    setModal(null)
    showSuccess('Order logged successfully')
  }

  const openAddModal = () => {
    setForm({
      customer: '',
      productId: '',
      product: '',
      amount: '',
      status: 'Pending',
      notes: '',
    })
    setModal('add')
  }

  const openViewModal = (order) => {
    navigate(`/admin/orders/${order.id}`)
  }

  const openEditModal = (order) => {
    navigate(`/admin/orders/${order.id}/edit`)
  }

  const updateStatus = (id, status) => {
    const updatedOrders = orders.map((o) => (o.id === id ? { ...o, status } : o))

    persist(updatedOrders)
    showSuccess(`Order status changed to ${status}`)

  }

  const confirmDelete = () => {
    if (!deleteTarget) return
    const id = deleteTarget.id
    persist(orders.filter((o) => o.id !== id))
    showSuccess('Order deleted successfully')

    setDeleteTarget(null)
  }

  const closeModal = () => {
    setModal(null)
  }

  const handleProductSelect = (productId, formType) => {
    const product = products.find((p) => p.id === productId)
    if (!product) return

    if (formType === 'add') {
      setForm((f) => ({
        ...f,
        productId: productId,
        product: product.name,
        amount: product.price,
      }))
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold sm:text-2xl" style={{ color: 'var(--color-text)' }}>
            Orders
          </h1>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="flex w-full items-center justify-center gap-1.5 rounded-md px-3 py-2 text-xs font-medium text-white transition-opacity hover:opacity-90 sm:w-auto"
          style={{ backgroundColor: 'var(--color-signal)' }}
        >
          <Plus className="h-4 w-4" />
          Log order
        </button>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-2 lg:grid-cols-6">
        <StatCard
          icon={ClipboardList}
          iconClassName="text-[color:var(--color-signal)]"
          value={stats.total}
          label="Total orders"
          detail={`${stats.confirmed} confirmed`}
        />
        <StatCard icon={Clock3} iconClassName="text-amber-600" value={stats.pending} label="Pending" detail="Awaiting action" />
        <StatCard icon={CheckCircle2} iconClassName="text-green-600" value={stats.delivered} label="Delivered" detail="Completed orders" />
        <StatCard icon={XCircle} iconClassName="text-red-600" value={stats.cancelled} label="Cancelled" detail="Excluded from revenue" />
        <StatCard icon={BarChart3} iconClassName="text-blue-600" value={formatKes(Math.round(stats.averageValue || 0))} label="Avg. order value" detail="Non-cancelled orders" />
        <StatCard icon={Wallet} iconClassName="text-emerald-600" value={formatKes(stats.revenue)} label="Revenue" detail="Excluding cancelled" />
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
        <div className="relative flex-1 sm:max-w-xs">
          <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gray-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search orders..."
            className="h-9 w-full rounded-md border border-gray-200 bg-transparent pl-8 pr-3 text-xs outline-none transition-colors focus:border-orange-500 focus:ring-0"
            style={{ color: 'var(--color-text)' }}
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-9 rounded-md border border-gray-200 bg-transparent px-2.5 text-xs outline-none focus:border-orange-500 focus:ring-0"
          style={{ color: 'var(--color-text)' }}
        >
          {STATUS_FILTERS.map((s) => (
            <option key={s} value={s}>
              {s === 'all' ? 'All statuses' : s}
            </option>
          ))}
        </select>

        {hasActiveFilters && (
          <button type="button" onClick={clearFilters} className="text-xs font-medium text-orange-600 hover:underline">
            Clear filters
          </button>
        )}

        <span className="ml-auto text-[11px] text-gray-400">
          {filteredOrders.length} of {orders.length} orders
        </span>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-lg border border-gray-200">
        <table className="w-full min-w-[680px] table-fixed text-left text-[10px]">
          <colgroup>
            <col className="w-1/6" />
            <col className="w-1/6" />
            <col className="w-1/6" />
            <col className="w-1/6" />
            <col className="w-1/6" />
            <col className="w-1/6" />
          </colgroup>
          <thead>
            <tr className="border-b border-gray-200" style={{ backgroundColor: 'var(--color-gray-100)' }}>
              <SortHeader label="Customer" sortKey="customer" />
              <SortHeader label="Product" sortKey="product" />
              <SortHeader label="Amount" sortKey="amount" align="right" />
              <SortHeader label="Date" sortKey="date" className="pl-8" />
              <th className="px-2 py-2 font-semibold text-gray-500">Status</th>
              <th className="px-2 py-2 text-right font-semibold text-gray-500">Actions</th>
            </tr>
          </thead>

          <tbody>
            {filteredOrders.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-3 py-10 text-center">
                  <ClipboardList className="mx-auto mb-2 h-6 w-6 text-gray-300" />
                  <p className="text-xs font-medium text-gray-600">No orders found</p>
                  <p className="mt-0.5 text-[11px] text-gray-400">
                    {orders.length === 0
                      ? 'Log your first order to get started'
                      : 'Try adjusting your search or filters'}
                  </p>
                </td>
              </tr>
            ) : (
              pagination.pageItems.map((o) => (
                <tr key={o.id} className="border-b border-gray-100 last:border-0 hover:bg-gray-50/60">
                  <td className="truncate px-2 py-1.5 font-medium" style={{ color: 'var(--color-text)' }}>
                    {o.customer}
                  </td>
                  <td className="truncate px-2 py-1.5 text-gray-600">{o.product}</td>
                  <td className="px-2 py-1.5 text-right font-medium" style={{ color: 'var(--color-text)' }}>
                    {formatKes(o.amount)}
                  </td>
                  <td className="px-2 py-1.5 pl-8 text-gray-500">{o.date}</td>
                  <td className="px-2 py-1.5">
                    <StatusSelect value={o.status} onChange={(e) => updateStatus(o.id, e.target.value)} compact />
                  </td>
                  <td className="px-2 py-1.5">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => openViewModal(o)}
                        aria-label="View order"
                        title="View order"
                        className="rounded-md p-1.5 transition-colors hover:bg-gray-100"
                      >
                        <Eye className="h-3.5 w-3.5 text-gray-600" />
                      </button>

                      <button
                        type="button"
                        onClick={() => openEditModal(o)}
                        aria-label="Edit order"
                        title="Edit order"
                        className="rounded-md p-1.5 transition-colors hover:bg-gray-100"
                      >
                        <Pencil className="h-3.5 w-3.5" style={{ color: 'var(--color-signal)' }} />
                      </button>

                      <button
                        type="button"
                        onClick={() => setDeleteTarget({ id: o.id, customer: o.customer })}
                        aria-label="Delete order"
                        title="Delete order"
                        className="rounded-md p-1.5 transition-colors hover:bg-red-50"
                      >
                        <Trash2 className="h-3.5 w-3.5 text-red-500" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <Pagination {...pagination} itemLabel="orders" />

      {/* Add Order Modal */}
      {modal === 'add' && (
        <Modal title="Log new order" description="Add a new customer order to the system." onClose={closeModal}>
          <form onSubmit={handleAdd}>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Customer name">
                <input
                  autoFocus
                  value={form.customer}
                  onChange={(e) => setForm((f) => ({ ...f, customer: e.target.value }))}
                  placeholder="Customer name"
                  className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:border-orange-500 focus:ring-0"
                />
              </Field>

              <Field label="Product">
                <select
                  value={form.productId}
                  onChange={(e) => handleProductSelect(e.target.value, 'add')}
                  className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:border-orange-500 focus:ring-0"
                >
                  <option value="">Select a product</option>
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} - {formatKes(p.price)}
                    </option>
                  ))}
                </select>
              </Field>

              <Field label="Amount (KSh)">
                <input
                  type="number"
                  min="0"
                  value={form.amount}
                  onChange={(e) => setForm((f) => ({ ...f, amount: e.target.value }))}
                  placeholder="Amount"
                  className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:border-orange-500 focus:ring-0"
                />
              </Field>

              <Field label="Status">
                <select
                  value={form.status}
                  onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}
                  className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:border-orange-500 focus:ring-0"
                >
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </Field>

              <Field label="Notes (optional)" className="sm:col-span-2">
                <textarea
                  value={form.notes}
                  onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
                  placeholder="Any special instructions or notes..."
                  rows={3}
                  className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:border-orange-500 focus:ring-0"
                />
              </Field>
            </div>

            <ModalActions onCancel={closeModal} submitText="Log order" />
          </form>
        </Modal>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete order?"
        message={`This will permanently remove the order for ${deleteTarget?.customer || 'this customer'}.`}
        confirmText="Delete"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  )
}

export function OrderDetailsPage() {
  const { orderId } = useParams()
  const navigate = useNavigate()
  const { showSuccess } = useStatus()
  const [orders, setOrders] = useState(getOrders())
  const order = orders.find((item) => item.id === orderId)
  const product = products.find((item) => item.id === order?.productId)

  if (!order) {
    return <OrderPageFrame><EmptyOrderPage onBack={() => navigate('/admin/orders')} /></OrderPageFrame>
  }

  const updateStatus = (event) => {
    const status = event.target.value
    const updated = orders.map((item) => item.id === order.id ? { ...item, status } : item)
    setOrders(updated)
    saveOrders(updated)
    showSuccess(`Order status changed to ${status}`)
  }

  return (
    <OrderPageFrame>
      <OrderPageHeader
        eyebrow="Order management"
        title={`Order ${order.id}`}
        description="Review customer, product, payment, and fulfilment information."
        backLabel="Back to orders"
        onBack={() => navigate('/admin/orders')}
        action={<Link to={`/admin/orders/${order.id}/edit`} className="inline-flex items-center gap-2 rounded-md bg-orange-600 px-3 py-2 text-xs font-medium text-white hover:bg-orange-700"><Pencil className="h-3.5 w-3.5" /> Edit order</Link>}
      />
      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.4fr)_minmax(280px,0.6fr)]">
        <section className="border border-gray-200 bg-white p-4 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-gray-100 pb-4">
            <div><p className="text-[11px] uppercase tracking-wide text-gray-400">Order value</p><p className="mt-1 text-2xl font-semibold text-gray-800">{formatKes(order.amount)}</p><p className="mt-1 text-xs text-gray-500">Recorded on {order.date}</p></div>
            <StatusSelect value={order.status} onChange={updateStatus} />
          </div>
          <div className="grid gap-4 py-5 sm:grid-cols-2">
            <DetailBlock label="Customer" value={order.customer} />
            <DetailBlock label="Order ID" value={order.id} />
            <DetailBlock label="Product" value={order.product} />
            <DetailBlock label="Catalog price" value={product ? formatKes(product.price) : 'Not available'} />
            <DetailBlock label="Payment status" value={order.status === 'Cancelled' ? 'Cancelled' : order.status === 'Pending' ? 'Awaiting confirmation' : 'Recorded'} />
            <DetailBlock label="Fulfilment status" value={order.status === 'Delivered' ? 'Delivered' : order.status} />
          </div>
          <div className="border-t border-gray-100 pt-4">
            <h2 className="text-xs font-semibold uppercase tracking-wide text-gray-500">Order notes</h2>
            <p className="mt-2 text-sm leading-6 text-gray-600">{order.notes || 'No notes were added to this order.'}</p>
          </div>
        </section>
        <aside className="space-y-4">
          <section className="border border-gray-200 bg-white p-4">
            <h2 className="text-xs font-semibold uppercase tracking-wide text-gray-500">Order progress</h2>
            <div className="mt-4 space-y-3">
              {STATUSES.filter((status) => status !== 'Cancelled').map((status, index) => {
                const active = order.status === status
                const complete = ['Confirmed', 'Delivered'].indexOf(order.status) >= index
                return <div key={status} className="flex items-center gap-2 text-xs"><span className={`h-2.5 w-2.5 rounded-full ${active || complete ? 'bg-orange-500' : 'bg-gray-200'}`} /><span className={active || complete ? 'font-medium text-gray-700' : 'text-gray-400'}>{status}</span></div>
              })}
            </div>
          </section>
          <section className="border border-gray-200 bg-white p-4">
            <h2 className="text-xs font-semibold uppercase tracking-wide text-gray-500">Product snapshot</h2>
            <div className="mt-3 space-y-2 text-xs"><DetailLine label="Brand" value={product?.brand || '—'} /><DetailLine label="Stock now" value={product?.stock ?? '—'} /><DetailLine label="Category" value={product?.category || '—'} /></div>
          </section>
        </aside>
      </div>
    </OrderPageFrame>
  )
}

export function OrderFormPage() {
  const { orderId } = useParams()
  const navigate = useNavigate()
  const { showSuccess, showError } = useStatus()
  const existing = getOrders().find((item) => item.id === orderId)
  const [form, setForm] = useState(() => existing ? { ...existing } : { customer: '', productId: '', amount: '', status: 'Pending', notes: '' })
  const selectedProduct = products.find((product) => product.id === form.productId)

  if (!existing) return <OrderPageFrame><EmptyOrderPage onBack={() => navigate('/admin/orders')} /></OrderPageFrame>

  const update = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }))
  const handleProduct = (event) => {
    const product = products.find((item) => item.id === event.target.value)
    setForm((current) => ({ ...current, productId: event.target.value, product: product?.name || '', amount: product?.price || '' }))
  }
  const save = (event) => {
    event.preventDefault()
    if (!form.customer.trim() || !form.productId) return showError('Customer name and product are required')
    const product = products.find((item) => item.id === form.productId)
    if (!product) return showError('Select a valid product')
    const updated = getOrders().map((item) => item.id === orderId ? { ...item, ...form, customer: form.customer.trim(), product: product.name, amount: Number(form.amount) || 0, notes: form.notes.trim() } : item)
    saveOrders(updated)
    showSuccess('Order updated successfully')
    navigate(`/admin/orders/${orderId}`)
  }

  return (
    <OrderPageFrame>
      <OrderPageHeader eyebrow="Order management" title={`Edit ${orderId}`} description="Update the order details, pricing, status, and fulfilment notes." backLabel="Back to order" onBack={() => navigate(`/admin/orders/${orderId}`)} action={<button type="submit" form="order-form" className="inline-flex items-center gap-2 rounded-md bg-orange-600 px-3 py-2 text-xs font-medium text-white hover:bg-orange-700"><Save className="h-3.5 w-3.5" /> Save changes</button>} />
      <form id="order-form" onSubmit={save} className="border border-gray-200 bg-white p-4 sm:p-6">
        <div className="grid gap-5 lg:grid-cols-2">
          <FormField label="Customer name"><input value={form.customer} onChange={update('customer')} className={orderInputClass} /></FormField>
          <FormField label="Product"><select value={form.productId} onChange={handleProduct} className={orderInputClass}><option value="">Select a product</option>{products.map((item) => <option key={item.id} value={item.id}>{item.name} - {formatKes(item.price)}</option>)}</select></FormField>
          <FormField label="Amount (KSh)"><input type="number" min="0" value={form.amount} onChange={update('amount')} className={orderInputClass} /></FormField>
          <FormField label="Status"><select value={form.status} onChange={update('status')} className={orderInputClass}>{STATUSES.map((status) => <option key={status}>{status}</option>)}</select></FormField>
          <FormField label="Notes" className="lg:col-span-2"><textarea rows={5} value={form.notes || ''} onChange={update('notes')} placeholder="Add payment, delivery, or customer notes..." className={orderInputClass} /></FormField>
        </div>
        <div className="mt-6 grid gap-3 border-t border-gray-100 pt-5 sm:grid-cols-3"><DetailLine label="Selected product" value={selectedProduct?.name || 'None'} /><DetailLine label="Catalog price" value={selectedProduct ? formatKes(selectedProduct.price) : '—'} /><DetailLine label="Current stock" value={selectedProduct?.stock ?? '—'} /></div>
      </form>
    </OrderPageFrame>
  )
}

function OrderPageFrame({ children }) {
  return <main className="w-full flex-1 px-4 py-5 sm:px-6">{children}</main>
}

function OrderPageHeader({ eyebrow, title, description, backLabel, onBack, action }) {
  return <div className="mb-5 flex flex-wrap items-end justify-between gap-3"><div><button type="button" onClick={onBack} className="mb-3 inline-flex items-center gap-2 text-xs text-gray-500 hover:text-orange-600"><ArrowLeft className="h-3.5 w-3.5" /> {backLabel}</button><p className="text-[11px] font-medium uppercase tracking-wide text-gray-500">{eyebrow}</p><h1 className="text-xl font-semibold text-gray-800 sm:text-2xl">{title}</h1><p className="mt-1 text-xs text-gray-500">{description}</p></div>{action}</div>
}

function EmptyOrderPage({ onBack }) {
  return <div className="border border-gray-200 bg-white p-8 text-center"><ClipboardList className="mx-auto h-8 w-8 text-gray-300" /><h1 className="mt-3 text-base font-semibold text-gray-700">Order not found</h1><button type="button" onClick={onBack} className="mt-4 text-xs font-medium text-orange-600 hover:underline">Return to orders</button></div>
}

function DetailBlock({ label, value }) {
  return <div><p className="text-[11px] uppercase tracking-wide text-gray-400">{label}</p><p className="mt-1 text-sm font-medium text-gray-700">{value}</p></div>
}

function DetailLine({ label, value }) {
  return <div className="flex items-center justify-between gap-3 border-b border-gray-50 pb-2 last:border-0"><span className="text-gray-400">{label}</span><span className="truncate font-medium text-gray-700">{value}</span></div>
}

function FormField({ label, children, className = '' }) {
  return <label className={`block ${className}`}><span className="text-xs font-semibold text-gray-600">{label}</span>{children}</label>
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
            <p className="mt-1 text-xs leading-5" style={{ color: 'var(--color-text-soft)' }}>
              {description}
            </p>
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

function Field({ label, children, className = '' }) {
  return (
    <label className={`block min-w-0 ${className}`}>
      <span className="text-xs font-semibold" style={{ color: 'var(--color-text-soft)' }}>
        {label}
      </span>
      {children}
    </label>
  )
}

function DetailRow({ label, value }) {
  return (
    <div className="flex flex-col gap-1 border-b border-gray-200 pb-3 last:border-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
      <span className="text-xs font-semibold" style={{ color: 'var(--color-text-soft)' }}>
        {label}
      </span>
      <span className="wrap-break-word text-sm font-medium sm:text-right" style={{ color: 'var(--color-text)' }}>
        {value}
      </span>
    </div>
  )
}