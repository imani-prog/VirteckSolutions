import { useEffect, useMemo, useState } from 'react'
import {
  Plus,
  Trash2,
  Eye,
  Pencil,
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
  Download,
  Copy,
  CreditCard,
  MapPin,
  History,
  Truck,
  PackageCheck,
} from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { getOrders, saveOrders, getProducts } from './adminStore'
import Pagination, { usePagination } from './Pagination'
import ConfirmDialog from '../components/ConfirmDialog'
import { useStatus } from '../components/status/StatusContext'
import { formatKes } from '../config'

const STATUSES = ['Pending', 'Confirmed', 'Packed', 'Shipped', 'Delivered', 'Cancelled']

const STATUS_FILTERS = ['all', ...STATUSES]

const PAYMENT_STATUSES = ['Unpaid', 'Paid', 'Refunded']

const PAYMENT_METHODS = ['Not specified', 'M-Pesa', 'Cash', 'Card', 'Bank transfer']

const STATUS_STYLES = {
  Pending: { bg: '#FEF3C7', color: '#B45309' },
  Confirmed: { bg: '#DBEAFE', color: '#1D4ED8' },
  Packed: { bg: '#EDE9FE', color: '#6D28D9' },
  Shipped: { bg: '#E0E7FF', color: '#4338CA' },
  Delivered: { bg: '#DCFCE7', color: '#16A34A' },
  Cancelled: { bg: '#FEE2E2', color: '#DC2626' },
}

const PAYMENT_STYLES = {
  Paid: { bg: '#DCFCE7', color: '#16A34A' },
  Unpaid: { bg: '#FEF3C7', color: '#B45309' },
  Refunded: { bg: '#FEE2E2', color: '#DC2626' },
}

const orderInputClass = 'mt-1 w-full rounded-md border border-gray-300 px-3 py-2.5 text-sm outline-none accent-focus focus:ring-0'

/* ------------------------------------------------------------
 * Order helpers
 * ------------------------------------------------------------
 * Orders created before these features existed only have
 * `amount`. normalizeOrder() fills the newer fields so the whole
 * page can rely on them without breaking old localStorage data.
 * ------------------------------------------------------------ */
function todayISO() {
  return new Date().toISOString().slice(0, 10)
}

function toNumber(value, fallback = 0) {
  const number = Number(value)
  return Number.isFinite(number) ? number : fallback
}

function formatMoment(value) {
  if (!value) return '—'
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleString('en-KE', { dateStyle: 'medium', timeStyle: 'short' })
}

function normalizeOrder(order) {
  const quantity = Math.max(1, toNumber(order.quantity, 1))
  const unitPrice = toNumber(order.unitPrice, toNumber(order.amount, 0))
  const deliveryFee = toNumber(order.deliveryFee, 0)
  const history = Array.isArray(order.history) && order.history.length > 0
    ? order.history
    : [{ status: order.status, at: order.date }]

  return {
    ...order,
    quantity,
    unitPrice,
    deliveryFee,
    paymentStatus: order.paymentStatus || (order.status === 'Delivered' ? 'Paid' : 'Unpaid'),
    paymentMethod: order.paymentMethod || 'Not specified',
    phone: order.phone || '',
    email: order.email || '',
    deliveryAddress: order.deliveryAddress || '',
    carrier: order.carrier || '',
    trackingNumber: order.trackingNumber || '',
    fulfillmentNote: order.fulfillmentNote || '',
    history,
  }
}

function orderTotal(order) {
  const quantity = Math.max(1, toNumber(order.quantity, 1))
  const unitPrice = toNumber(order.unitPrice, toNumber(order.amount, 0))
  return unitPrice * quantity + toNumber(order.deliveryFee, 0)
}

function statusHistoryEntry(status) {
  return { status, at: new Date().toISOString() }
}

function withStatusHistory(order, status) {
  if (order.status === status) return order
  const timestamp = new Date().toISOString()
  return {
    ...order,
    status,
    history: [...(order.history || []), { status, at: timestamp }],
    fulfillmentTimestamps: {
      ...(order.fulfillmentTimestamps || {}),
      [status]: timestamp,
    },
  }
}

const FULFILLMENT_STAGES = ['Pending', 'Confirmed', 'Packed', 'Shipped', 'Delivered']

function nextFulfillmentStatus(status) {
  const index = FULFILLMENT_STAGES.indexOf(status)
  return index >= 0 ? FULFILLMENT_STAGES[index + 1] || null : null
}

function emptyOrderForm() {
  return {
    customer: '',
    phone: '',
    email: '',
    productId: '',
    product: '',
    quantity: '1',
    unitPrice: '',
    deliveryFee: '0',
    status: 'Pending',
    paymentStatus: 'Unpaid',
    paymentMethod: 'Not specified',
    deliveryAddress: '',
    notes: '',
    date: todayISO(),
  }
}

function formFromOrder(order) {
  const normalized = normalizeOrder(order)
  return {
    customer: normalized.customer || '',
    phone: normalized.phone || '',
    email: normalized.email || '',
    productId: normalized.productId || '',
    product: normalized.product || '',
    quantity: String(normalized.quantity ?? 1),
    unitPrice: String(normalized.unitPrice ?? ''),
    deliveryFee: String(normalized.deliveryFee ?? 0),
    status: normalized.status || 'Pending',
    paymentStatus: normalized.paymentStatus || 'Unpaid',
    paymentMethod: normalized.paymentMethod || 'Not specified',
    deliveryAddress: normalized.deliveryAddress || '',
    notes: normalized.notes || '',
    date: normalized.date || todayISO(),
  }
}

function validateOrderForm(form) {
  const errors = {}

  if (!form.customer.trim()) errors.customer = 'Customer name is required'
  if (!form.productId) errors.productId = 'Select a product'
  if (toNumber(form.quantity, 0) < 1) errors.quantity = 'Quantity must be at least 1'
  if (form.unitPrice !== '' && toNumber(form.unitPrice, -1) < 0) errors.unitPrice = 'Price cannot be negative'
  if (form.deliveryFee !== '' && toNumber(form.deliveryFee, -1) < 0) errors.deliveryFee = 'Fee cannot be negative'
  if (form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) errors.email = 'Enter a valid email'
  if (form.phone.trim() && !/^[+0-9()\s-]{7,20}$/.test(form.phone.trim())) errors.phone = 'Enter a valid phone number'

  return errors
}

function buildOrder(form, products, base = {}) {
  const product = products.find((item) => item.id === form.productId)
  const quantity = Math.max(1, toNumber(form.quantity, 1))
  const unitPrice = form.unitPrice === '' ? toNumber(product?.price, 0) : toNumber(form.unitPrice, 0)
  const deliveryFee = toNumber(form.deliveryFee, 0)

  return {
    ...base,
    customer: form.customer.trim(),
    phone: form.phone.trim(),
    email: form.email.trim(),
    productId: form.productId,
    product: product?.name || form.product || '',
    quantity,
    unitPrice,
    deliveryFee,
    amount: unitPrice * quantity + deliveryFee,
    status: form.status,
    paymentStatus: form.paymentStatus,
    paymentMethod: form.paymentMethod,
    deliveryAddress: form.deliveryAddress.trim(),
    notes: form.notes.trim(),
    date: form.date || todayISO(),
  }
}

function csvCell(value) {
  return `"${String(value ?? '').replace(/"/g, '""')}"`
}

function exportOrdersCsv(list) {
  const headers = [
    'Order ID', 'Date', 'Customer', 'Phone', 'Email', 'Product', 'Quantity',
    'Unit price', 'Delivery fee', 'Total', 'Status', 'Payment status',
    'Payment method', 'Delivery address', 'Carrier', 'Tracking number', 'Notes',
  ]

  const rows = list.map((order) => {
    const normalized = normalizeOrder(order)
    return [
      normalized.id, normalized.date, normalized.customer, normalized.phone, normalized.email,
      normalized.product, normalized.quantity, normalized.unitPrice, normalized.deliveryFee,
      orderTotal(normalized), normalized.status, normalized.paymentStatus,
      normalized.paymentMethod, normalized.deliveryAddress, normalized.carrier,
      normalized.trackingNumber, normalized.notes,
    ]
  })

  const csv = [headers, ...rows].map((row) => row.map(csvCell).join(',')).join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `orders-${todayISO()}.csv`
  link.click()
  URL.revokeObjectURL(url)
}

function StatCard({ icon: Icon, iconClassName, value, label, detail }) {
  return (
    <div className="flex min-w-0 items-start gap-2.5 rounded-lg border border-gray-200 px-3 py-2.5" style={{ backgroundColor: 'var(--color-paper-raised)' }}>
      <Icon className={`h-5 w-5 accent-text shrink-0 ${iconClassName}`} />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
          <p className="wrap-break-word text-lg font-semibold leading-none">{value}</p>
          <p className="wrap-break-word text-sm text-gray-700">{label}</p>
        </div>
        {detail && <p className="mt-1 wrap-break-word text-[10px] text-gray-400">{detail}</p>}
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
        } accent-focus focus:outline-none focus:ring-0`}
      style={{color: style.color }}
    >
      {STATUSES.map((s) => (
        <option key={s} value={s} style={{ backgroundColor: '#fff', color: '#111827' }}>
          {s}
        </option>
      ))}
    </select>
  )
}

function PaymentPill({ status }) {
  const style = PAYMENT_STYLES[status] || { bg: '#F3F4F6', color: '#374151' }
  return (
    <span className="inline-flex rounded-full px-2 py-0.5 text-[10px] font-medium" style={{ color: style.color }}>
      {status}
    </span>
  )
}

export default function OrdersPage() {
  const { showSuccess } = useStatus()
  const navigate = useNavigate()
  const products = useMemo(() => getProducts(), [])
  const [orders, setOrders] = useState(() => getOrders().map(normalizeOrder))
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [paymentFilter, setPaymentFilter] = useState('all')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [sort, setSort] = useState({ key: 'date', direction: 'desc' })
  const [selectedIds, setSelectedIds] = useState([])

  const [deleteTarget, setDeleteTarget] = useState(null)
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false)

  const persist = (list) => {
    setOrders(list)
    saveOrders(list)
  }

  /* ------------------------------------------------------------
   * Stats
   * ------------------------------------------------------------ */
  const stats = useMemo(() => {
    const pending = orders.filter((o) => o.status === 'Pending').length
    const packed = orders.filter((o) => o.status === 'Packed').length
    const shipped = orders.filter((o) => o.status === 'Shipped').length
    const delivered = orders.filter((o) => o.status === 'Delivered').length
    const cancelled = orders.filter((o) => o.status === 'Cancelled').length
    const confirmed = orders.filter((o) => o.status === 'Confirmed').length
    const activeOrders = orders.filter((o) => o.status !== 'Cancelled')
    const revenue = activeOrders.reduce((sum, o) => sum + orderTotal(o), 0)
    const unpaid = activeOrders.filter((o) => normalizeOrder(o).paymentStatus !== 'Paid').length
    const averageValue = activeOrders.length ? revenue / activeOrders.length : 0

    return { total: orders.length, pending, packed, shipped, delivered, cancelled, confirmed, revenue, averageValue, unpaid }
  }, [orders])

  /* ------------------------------------------------------------
   * Filtering + sorting
   * ------------------------------------------------------------ */
  const filteredOrders = useMemo(() => {
    const query = search.trim().toLowerCase()

    const list = orders.filter((o) => {
      const normalized = normalizeOrder(o)

      if (statusFilter !== 'all' && normalized.status !== statusFilter) return false
      if (paymentFilter !== 'all' && normalized.paymentStatus !== paymentFilter) return false
      if (dateFrom && normalized.date < dateFrom) return false
      if (dateTo && normalized.date > dateTo) return false
      if (!query) return true

      return [
        normalized.id, normalized.customer, normalized.product, normalized.status,
        normalized.paymentStatus, normalized.paymentMethod, normalized.date,
        normalized.notes, normalized.phone, normalized.email, normalized.deliveryAddress,
      ].some((value) => String(value || '').toLowerCase().includes(query))
    })

    return [...list].sort((a, b) => {
      let aVal
      let bVal

      if (sort.key === 'amount') {
        aVal = orderTotal(a)
        bVal = orderTotal(b)
      } else {
        aVal = String(a[sort.key] || '').toLowerCase()
        bVal = String(b[sort.key] || '').toLowerCase()
      }

      if (aVal < bVal) return sort.direction === 'asc' ? -1 : 1
      if (aVal > bVal) return sort.direction === 'asc' ? 1 : -1
      return 0
    })
  }, [orders, search, statusFilter, paymentFilter, dateFrom, dateTo, sort])

  const pagination = usePagination(filteredOrders, 10)

  const selectedSet = new Set(selectedIds)
  const pageItems = pagination.pageItems
  const allOnPageSelected = pageItems.length > 0 && pageItems.every((o) => selectedSet.has(o.id))
  const someOnPageSelected = pageItems.some((o) => selectedSet.has(o.id))

  const toggleSelect = (id) => {
    setSelectedIds((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id])
  }

  const toggleSelectPage = () => {
    const pageIds = pageItems.map((o) => o.id)
    setSelectedIds((current) => {
      const allSelected = pageIds.every((id) => current.includes(id))
      if (allSelected) return current.filter((id) => !pageIds.includes(id))
      return [...new Set([...current, ...pageIds])]
    })
  }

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

  const hasActiveFilters = search.trim() || statusFilter !== 'all' || paymentFilter !== 'all' || dateFrom || dateTo

  const clearFilters = () => {
    setSearch('')
    setStatusFilter('all')
    setPaymentFilter('all')
    setDateFrom('')
    setDateTo('')
    setSelectedIds([])
  }

  /* ------------------------------------------------------------
   * CRUD handlers
   * ------------------------------------------------------------ */
  const openAddPage = () => {
    navigate('/admin/orders/new')
  }

  const openViewPage = (order) => {
    navigate(`/admin/orders/${order.id}`)
  }

  const openEditPage = (order) => {
    navigate(`/admin/orders/${order.id}/edit`)
  }

  const updateStatus = (id, status) => {
    const updatedOrders = orders.map((o) => (o.id === id ? withStatusHistory(o, status) : o))

    persist(updatedOrders)
    showSuccess(`Order status changed to ${status}`)
  }

  const applyBulkStatus = (status) => {
    if (!status || selectedIds.length === 0) return

    const idSet = new Set(selectedIds)
    persist(orders.map((o) => (idSet.has(o.id) ? withStatusHistory(o, status) : o)))
    showSuccess(`${selectedIds.length} order${selectedIds.length === 1 ? '' : 's'} marked ${status}`)
    setSelectedIds([])
  }

  const confirmDelete = () => {
    if (!deleteTarget) return
    persist(orders.filter((o) => o.id !== deleteTarget.id))
    setSelectedIds((current) => current.filter((id) => id !== deleteTarget.id))
    showSuccess('Order deleted successfully')
    setDeleteTarget(null)
  }

  const confirmBulkDelete = () => {
    const idSet = new Set(selectedIds)
    persist(orders.filter((o) => !idSet.has(o.id)))
    showSuccess(`${selectedIds.length} order${selectedIds.length === 1 ? '' : 's'} deleted`)
    setSelectedIds([])
    setBulkDeleteOpen(false)
  }

  const handleExport = () => {
    exportOrdersCsv(filteredOrders)
    showSuccess(`Exported ${filteredOrders.length} order${filteredOrders.length === 1 ? '' : 's'}`)
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold sm:text-2xl" style={{ color: 'var(--color-text)' }}>
            Orders
          </h1>
        </div>

        <div className="flex w-full gap-2 sm:w-auto">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-md border border-gray-300 px-3 py-2 text-xs font-medium transition-colors hover:bg-gray-50 sm:flex-none"
            style={{ color: 'var(--color-text)' }}
          >
            <Download className="h-4 w-4" />
            Export CSV
          </button>

          <button
            type="button"
            onClick={openAddPage}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-md px-3 py-2 text-xs font-medium text-white transition-opacity hover:opacity-90 sm:flex-none"
            style={{ backgroundColor: 'var(--color-signal)' }}
          >
            <Plus className="h-4 w-4" />
            Log order
          </button>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-2 lg:grid-cols-4 xl:grid-cols-8">
        <StatCard
          icon={ClipboardList}
          iconClassName="accent-text"
          value={stats.total}
          label="Total orders"
          detail={`${stats.confirmed} confirmed`}
        />
        <StatCard icon={Clock3}  value={stats.pending} label="Pending" detail="Awaiting action" />
        <StatCard icon={PackageCheck} value={stats.packed} label="Packed" detail="Ready to ship" />
        <StatCard icon={Truck} value={stats.shipped} label="Shipped" detail="In transit" />
        <StatCard icon={CheckCircle2} value={stats.delivered} label="Delivered" detail="Completed orders" />
        <StatCard icon={XCircle} value={stats.cancelled} label="Cancelled" detail="Excluded from revenue" />
        <StatCard icon={BarChart3} value={formatKes(Math.round(stats.averageValue || 0))} label="Avg. order value" detail="Non-cancelled orders" />
        <StatCard icon={Wallet} value={formatKes(stats.revenue)} label="Revenue" detail={`${stats.unpaid} unpaid order${stats.unpaid === 1 ? '' : 's'}`} />
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-2.5 lg:flex-row lg:flex-wrap lg:items-center">
        <div className="relative flex-1 lg:max-w-xs">
          <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gray-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search orders, customers, phone..."
            className="h-9 w-full rounded-md border border-gray-200 bg-transparent pl-8 pr-3 text-xs outline-none transition-colors accent-focus focus:ring-0"
            
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter by status"
          className="h-9 rounded-md border border-gray-200 bg-transparent px-2.5 text-xs outline-none accent-focus focus:ring-0"
          
        >
          {STATUS_FILTERS.map((s) => (
            <option key={s} value={s}>
              {s === 'all' ? 'All statuses' : s}
            </option>
          ))}
        </select>

        <select
          value={paymentFilter}
          onChange={(e) => setPaymentFilter(e.target.value)}
          aria-label="Filter by payment status"
          className="h-9 rounded-md border border-gray-200 bg-transparent px-2.5 text-xs outline-none accent-focus focus:ring-0"
         
        >
          <option value="all">All payments</option>
          {PAYMENT_STATUSES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>

        <div className="flex items-center gap-1.5">
          <input
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            aria-label="From date"
            className="h-9 rounded-md border border-gray-200 bg-transparent px-2 text-xs outline-none accent-focus focus:ring-0"
           
          />
          <span className="text-[11px] text-gray-400">to</span>
          <input
            type="date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            aria-label="To date"
            className="h-9 rounded-md border border-gray-200 bg-transparent px-2 text-xs outline-none accent-focus focus:ring-0"
          
          />
        </div>

        {hasActiveFilters && (
          <button type="button" onClick={clearFilters} className="text-xs font-medium accent-text hover:underline">
            Clear filters
          </button>
        )}

      </div>

      {/* Bulk actions */}
      {selectedIds.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 px-3 py-2">
          <span className="text-xs font-semibold accent-text">{selectedIds.length} selected</span>

          <select
            value=""
            onChange={(e) => applyBulkStatus(e.target.value)}
            aria-label="Change status for selected orders"
            className="h-8 rounded-md border border-gray-200 bg-white px-2 text-xs outline-none accent-focus"
          >
            <option value="">Change status…</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setBulkDeleteOpen(true)}
            className="inline-flex items-center gap-1 rounded-md border border-red-200 bg-white px-2.5 py-1.5 text-xs font-medium text-red-600 transition-colors hover:bg-red-50 cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Delete
          </button>

          <button type="button" onClick={() => setSelectedIds([])} className="ml-auto text-xs font-medium text-gray-500 hover:text-gray-700">
            Clear
          </button>
        </div>
      )}

      {/* Table */}
      <div className="overflow-x-auto border border-gray-200 rounded-lg">
        <table className="w-full min-w-210 table-fixed text-left text-[10px]">
          <colgroup>
            <col className="w-[4%]" />
            <col className="w-[18%]" />
            <col className="w-[19%]" />
            <col className="w-[13%]" />
            <col className="w-[12%]" />
            <col className="w-[11%]" />
            <col className="w-[12%]" />
            <col className="w-[11%]" />
          </colgroup>
          <thead>
            <tr className="border-b border-gray-200" style={{ backgroundColor: 'var(--color-gray-100)' }}>
              <th className="px-2 py-2">
                <input
                  type="checkbox"
                  checked={allOnPageSelected}
                  ref={(node) => {
                    if (node) node.indeterminate = someOnPageSelected && !allOnPageSelected
                  }}
                  onChange={toggleSelectPage}
                  aria-label="Select all orders on this page"
                  className="h-3.5 w-3.5"
                />
              </th>
              <SortHeader label="Customer" sortKey="customer" />
              <SortHeader label="Product" sortKey="product" />
              <SortHeader label="Amount" sortKey="amount" align="right" />
              <SortHeader label="Payment" sortKey="paymentStatus" />
              <SortHeader label="Date" sortKey="date" />
              <SortHeader label="Status" sortKey="status" />
              <th className="px-2 py-2 text-right font-semibold text-gray-500">Actions</th>
            </tr>
          </thead>

          <tbody>
            {filteredOrders.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-3 py-10 text-center">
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
              pageItems.map((o) => (
                <tr
                  key={o.id}
                  className={`border-b border-gray-100 last:border-0 hover:bg-gray-50/60 ${selectedSet.has(o.id) ? '' : ''}`}
                >
                  <td className="px-2 py-1.5">
                    <input
                      type="checkbox"
                      checked={selectedSet.has(o.id)}
                      onChange={() => toggleSelect(o.id)}
                      aria-label={`Select order ${o.id}`}
                      className="h-3.5 w-3.5"
                    />
                  </td>
                  <td
                    className="truncate px-2 py-1.5 font-medium"
                    style={{ color: 'var(--color-text)' }}
                    title={[o.customer, o.phone, o.email].filter(Boolean).join(' · ')}
                  >
                    {o.customer}
                  </td>
                  <td className="truncate px-2 py-1.5 text-gray-600" title={o.product}>
                    {o.product}
                    {o.quantity > 1 ? <span className="ml-1 font-medium text-gray-400">×{o.quantity}</span> : null}
                  </td>
                  <td className="px-2 py-1.5 text-right font-medium" style={{ color: 'var(--color-text)' }}>
                    {formatKes(Math.round(orderTotal(o)))}
                  </td>
                  <td className="px-2 py-1.5" title={o.paymentMethod}>
                    <PaymentPill status={o.paymentStatus} />
                  </td>
                  <td className="truncate px-2 py-1.5 text-gray-500">{o.date}</td>
                  <td className="px-2 py-1.5">
                    <StatusSelect value={o.status} onChange={(e) => updateStatus(o.id, e.target.value)} compact />
                  </td>
                  <td className="px-2 py-1.5">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => openViewPage(o)}
                        aria-label="View order"
                        title="View order"
                        className="rounded-md p-1.5 transition-colors hover:bg-gray-100"
                      >
                        <Eye className="h-3.5 w-3.5 text-gray-600" />
                      </button>

                      <button
                        type="button"
                        onClick={() => openEditPage(o)}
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

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete order?"
        message={`This will permanently remove the order for ${deleteTarget?.customer || 'this customer'}.`}
        confirmText="Delete"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      <ConfirmDialog
        open={bulkDeleteOpen}
        title={`Delete ${selectedIds.length} order${selectedIds.length === 1 ? '' : 's'}?`}
        message="This will permanently remove the selected orders. This action cannot be undone."
        confirmText="Delete orders"
        onConfirm={confirmBulkDelete}
        onCancel={() => setBulkDeleteOpen(false)}
      />
    </div>
  )
}

function OrderFormFields({ form, setForm, products, errors = {} }) {
  const update = (key) => (event) => {
    const value = event.target.value
    setForm((current) => ({ ...current, [key]: value }))
  }

  const handleProduct = (event) => {
    const productId = event.target.value
    const product = products.find((item) => item.id === productId)
    setForm((current) => ({
      ...current,
      productId,
      product: product?.name || '',
      unitPrice: product ? String(product.price) : current.unitPrice,
    }))
  }

  const quantity = Math.max(0, toNumber(form.quantity, 0))
  const unitPrice = toNumber(form.unitPrice, 0)
  const deliveryFee = toNumber(form.deliveryFee, 0)
  const total = unitPrice * quantity + deliveryFee

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Customer name" error={errors.customer}>
          <input
            autoFocus
            value={form.customer}
            onChange={update('customer')}
            placeholder="e.g. Mary Wanjiku"
            className={orderInputClass}
            aria-invalid={Boolean(errors.customer)}
          />
        </Field>

        <Field label="Phone number" error={errors.phone}>
          <input
            value={form.phone}
            onChange={update('phone')}
            placeholder="+254 7xx xxx xxx"
            className={orderInputClass}
            aria-invalid={Boolean(errors.phone)}
          />
        </Field>

        <Field label="Email (optional)" error={errors.email}>
          <input
            type="email"
            value={form.email}
            onChange={update('email')}
            placeholder="customer@email.com"
            className={orderInputClass}
            aria-invalid={Boolean(errors.email)}
          />
        </Field>

        <Field label="Product" error={errors.productId}>
          <select
            value={form.productId}
            onChange={handleProduct}
            className={orderInputClass}
            aria-invalid={Boolean(errors.productId)}
          >
            <option value="">Select a product</option>
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} — {formatKes(p.price)}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Order date">
          <input type="date" value={form.date} onChange={update('date')} className={orderInputClass} />
        </Field>

        <Field label="Quantity" error={errors.quantity}>
          <input
            type="number"
            min="1"
            step="1"
            value={form.quantity}
            onChange={update('quantity')}
            className={orderInputClass}
            aria-invalid={Boolean(errors.quantity)}
          />
        </Field>

        <Field label="Unit price (KSh)" error={errors.unitPrice}>
          <input
            type="number"
            min="0"
            value={form.unitPrice}
            onChange={update('unitPrice')}
            placeholder="0"
            className={orderInputClass}
            aria-invalid={Boolean(errors.unitPrice)}
          />
        </Field>

        <Field label="Delivery fee (KSh)" error={errors.deliveryFee}>
          <input
            type="number"
            min="0"
            value={form.deliveryFee}
            onChange={update('deliveryFee')}
            className={orderInputClass}
            aria-invalid={Boolean(errors.deliveryFee)}
          />
        </Field>

        <Field label="Status">
          <select value={form.status} onChange={update('status')} className={orderInputClass}>
            {STATUSES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </Field>

        <Field label="Payment status">
          <select value={form.paymentStatus} onChange={update('paymentStatus')} className={orderInputClass}>
            {PAYMENT_STATUSES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </Field>

        <Field label="Payment method">
          <select value={form.paymentMethod} onChange={update('paymentMethod')} className={orderInputClass}>
            {PAYMENT_METHODS.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </Field>

        <Field label="Delivery address (optional)" className="sm:col-span-2">
          <input
            value={form.deliveryAddress}
            onChange={update('deliveryAddress')}
            placeholder="Estate, street, landmark..."
            className={orderInputClass}
          />
        </Field>

        <Field label="Notes (optional)" className="sm:col-span-2">
          <textarea
            value={form.notes}
            onChange={update('notes')}
            placeholder="Payment, delivery or customer notes..."
            rows={3}
            className={orderInputClass}
          />
        </Field>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2.5">
        <span className="text-[11px] text-gray-500">
          {formatKes(Math.round(unitPrice))} × {quantity || 0}
          {deliveryFee ? ` + ${formatKes(Math.round(deliveryFee))} delivery` : ''}
        </span>
        <span className="text-sm font-semibold" >
          Total {formatKes(Math.round(total))}
        </span>
      </div>
    </div>
  )
}

export function OrderDetailsPage() {
  const { orderId } = useParams()
  const navigate = useNavigate()
  const { showSuccess } = useStatus()
  const products = useMemo(() => getProducts(), [])
  const [orders, setOrders] = useState(() => getOrders().map(normalizeOrder))
  const order = orders.find((item) => item.id === orderId)

  if (!order) {
    return <OrderPageFrame><EmptyOrderPage onBack={() => navigate('/admin/orders')} /></OrderPageFrame>
  }

  const product = products.find((item) => item.id === order.productId)
  const total = orderTotal(order)

  const updateStatus = (event) => {
    const status = event.target.value
    const updated = orders.map((item) => item.id === order.id ? withStatusHistory(item, status) : item)
    setOrders(updated)
    saveOrders(updated)
    showSuccess(`Order status changed to ${status}`)
  }

  const updateOrderFields = (fields) => {
    const updated = orders.map((item) => item.id === order.id ? { ...item, ...fields } : item)
    setOrders(updated)
    saveOrders(updated)
  }

  const advanceFulfillment = () => {
    const nextStatus = nextFulfillmentStatus(order.status)
    if (!nextStatus) return
    const updated = orders.map((item) => item.id === order.id ? withStatusHistory(item, nextStatus) : item)
    setOrders(updated)
    saveOrders(updated)
    showSuccess(`Order marked ${nextStatus}`)
  }

  const duplicate = () => {
    const copy = {
      ...order,
      id: `o${Date.now()}`,
      date: todayISO(),
      status: 'Pending',
      paymentStatus: 'Unpaid',
      history: [statusHistoryEntry('Pending')],
    }
    const updated = [copy, ...orders]
    setOrders(updated)
    saveOrders(updated)
    showSuccess('Order duplicated')
    navigate(`/admin/orders/${copy.id}`)
  }

  return (
    <OrderPageFrame>
      <OrderPageHeader
        title={`Order ${order.id}`}
        description="Review customer, product, payment and fulfilment information."
        backLabel="Back to orders"
        onBack={() => navigate('/admin/orders')}
        action={
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={duplicate}
              className="inline-flex items-center gap-2 rounded-md border border-gray-300 px-3 py-2 text-xs font-medium transition-colors hover:bg-gray-50"
              style={{ color: 'var(--color-text)' }}
            >
              <Copy className="h-3.5 w-3.5" /> Duplicate
            </button>
            <Link to={`/admin/orders/${order.id}/edit`} className="inline-flex items-center gap-2 rounded-md accent-bg px-3 py-2 text-xs font-medium text-white accent-hover-bg">
              <Pencil className="h-3.5 w-3.5" /> Edit order
            </Link>
          </div>
        }
      />

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.4fr)_minmax(280px,0.6fr)]">
        <section className="border border-gray-200 rounded-lg bg-white p-4 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-gray-100 pb-4">
            <div>
              <p className="text-[11px] tracking-wide font-semibold">Order total</p>
              <p className="mt-1 text-2xl font-semibold text-gray-800">{formatKes(Math.round(total))}</p>
              <p className="mt-1 text-xs text-gray-500">Recorded on {order.date}</p>
            </div>
            <div className="flex flex-wrap items-center justify-end gap-2">
              {nextFulfillmentStatus(order.status) && (
                <button
                  type="button"
                  onClick={advanceFulfillment}
                  className="inline-flex items-center gap-1.5 rounded-md accent-bg px-2.5 py-1.5 text-[11px] font-medium text-white accent-hover-bg"
                >
                  {nextFulfillmentStatus(order.status) === 'Shipped' ? <Truck className="h-3.5 w-3.5" /> : <PackageCheck className="h-3.5 w-3.5" />}
                  Mark {nextFulfillmentStatus(order.status)}
                </button>
              )}
              <StatusSelect value={order.status} onChange={updateStatus} />
            </div>
          </div>

          <div className="grid gap-4 py-5 sm:grid-cols-2">
            <DetailBlock label="Customer" value={order.customer} />
            <DetailBlock label="Order ID" value={order.id} />
            <DetailBlock label="Phone" value={order.phone || '—'} />
            <DetailBlock label="Email" value={order.email || '—'} />
            <DetailBlock label="Product" value={order.product} />
            <DetailBlock label="Quantity" value={order.quantity} />
            <DetailBlock label="Unit price" value={formatKes(order.unitPrice)} />
            <DetailBlock label="Delivery fee" value={order.deliveryFee ? formatKes(order.deliveryFee) : 'Free'} />
            <DetailBlock label="Catalog price" value={product ? formatKes(product.price) : 'Not available'} />
            <DetailBlock label="Delivery address" value={order.deliveryAddress || '—'} />
          </div>

          <div className="border-t border-gray-100 pt-4">
            <h2 className="text-xs font-semibold tracking-wide">Order notes</h2>
            <p className="mt-2 text-sm leading-6 text-gray-600">{order.notes || 'No notes were added to this order.'}</p>
          </div>
        </section>

        <aside className="space-y-4">
          <section className="border border-gray-200 rounded-lg bg-white p-4">
            <h2 className="text-xs font-semibold tracking-wide ">Order progress</h2>
            <div className="mt-4 space-y-3">
              {FULFILLMENT_STAGES.map((status, index) => {
                const active = order.status === status
                const currentIndex = FULFILLMENT_STAGES.indexOf(order.status)
                const complete = currentIndex >= index
                const timestamp = order.fulfillmentTimestamps?.[status] || order.history?.find((entry) => entry.status === status)?.at
                return (
                  <div key={status} className="flex items-start gap-2 text-xs">
                    <span className={`mt-0.5 h-2.5 w-2.5 shrink-0 rounded-full ${active || complete ? 'accent-bg' : 'bg-gray-200'}`} />
                    <span className={active || complete ? 'font-medium text-gray-700' : 'text-gray-400'}>
                      {status}
                      {timestamp && <span className="ml-2 text-[10px] font-normal text-gray-400">{formatMoment(timestamp)}</span>}
                    </span>
                  </div>
                )
              })}
              {order.status === 'Cancelled' && <div className="flex items-center gap-2 text-xs font-medium text-red-600"><span className="h-2.5 w-2.5 rounded-full bg-red-500" />Cancelled</div>}
            </div>
          </section>

          <section className="border border-gray-200 rounded-lg bg-white p-4">
            <h2 className="flex items-center gap-2 text-xs font-semibold tracking-wide">
              <CreditCard className="h-3.5 w-3.5" /> Payment
            </h2>
            <div className="mt-3 space-y-2 text-xs">
              <div className="flex items-center justify-between gap-3">
                <span className="text-gray-500">Status</span>
                <select
                  value={order.paymentStatus}
                  onChange={(event) => {
                    updateOrderFields({ paymentStatus: event.target.value })
                    showSuccess(`Payment marked ${event.target.value}`)
                  }}
                  className="rounded border border-gray-200 bg-transparent px-2 py-1 text-[11px] outline-none accent-focus"
                  aria-label="Payment status"
                >
                  {PAYMENT_STATUSES.map((status) => <option key={status} value={status}>{status}</option>)}
                </select>
              </div>
              <DetailLine label="Method" value={order.paymentMethod} />
              <DetailLine label="Total" value={formatKes(Math.round(total))} />
            </div>
          </section>

          <section className="border border-gray-200 rounded-lg bg-white p-4">
            <h2 className="flex items-center gap-2 text-xs font-semibold tracking-wide">
              <MapPin className="h-3.5 w-3.5" /> Delivery
            </h2>
            <div className="mt-3 space-y-2 text-xs">
              <DetailLine label="Address" value={order.deliveryAddress || '—'} />
              <DetailLine label="Fee" value={order.deliveryFee ? formatKes(order.deliveryFee) : 'Free'} />
              <label className="block pt-2">
                <span className="text-gray-500">Carrier</span>
                <input
                  value={order.carrier}
                  onChange={(event) => updateOrderFields({ carrier: event.target.value })}
                  onBlur={(event) => updateOrderFields({ carrier: event.target.value.trim() })}
                  placeholder="e.g. Fargo Courier"
                  className="mt-1 w-full rounded border border-gray-200 px-2 py-1.5 text-[11px] outline-none accent-focus"
                />
              </label>
              <label className="block pt-1">
                <span className="text-gray-500">Tracking number</span>
                <input
                  value={order.trackingNumber}
                  onChange={(event) => updateOrderFields({ trackingNumber: event.target.value })}
                  onBlur={(event) => updateOrderFields({ trackingNumber: event.target.value.trim() })}
                  placeholder="Add tracking number"
                  className="mt-1 w-full rounded border border-gray-200 px-2 py-1.5 text-[11px] outline-none accent-focus"
                />
              </label>
            </div>
          </section>

          <section className="border border-gray-200 rounded-lg bg-white p-4">
            <h2 className="flex items-center gap-2 text-xs font-semibold tracking-wide">
              <History className="h-3.5 w-3.5" /> History
            </h2>
            <div className="mt-3 space-y-3">
              {[...order.history].reverse().map((entry, index) => (
                <div key={`${entry.status}-${index}`} className="flex items-start gap-2 text-xs">
                  <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full accent-bg" />
                  <div className="min-w-0">
                    <p className="font-medium text-gray-700">{entry.status}</p>
                    <p className="text-[10px] text-gray-400">{formatMoment(entry.at)}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="border border-gray-200 rounded-lg bg-white p-4">
            <h2 className="text-xs font-semibold tracking-wide">Product snapshot</h2>
            <div className="mt-3 space-y-2 text-xs">
              <DetailLine label="Brand" value={product?.brand || '—'} />
              <DetailLine label="Stock now" value={product?.stock ?? '—'} />
              <DetailLine label="Category" value={product?.category || '—'} />
            </div>
          </section>
        </aside>
      </div>
    </OrderPageFrame>
  )
}

export function OrderFormPage({ isNew = false }) {
  const { orderId } = useParams()
  const navigate = useNavigate()
  const { showSuccess, showError } = useStatus()
  const products = useMemo(() => getProducts(), [])
  const existing = useMemo(() => isNew ? null : getOrders().find((item) => item.id === orderId), [isNew, orderId])
  const [form, setForm] = useState(() => (existing ? formFromOrder(existing) : emptyOrderForm()))
  const [errors, setErrors] = useState({})

  useEffect(() => {
    setForm(existing ? formFromOrder(existing) : emptyOrderForm())
    setErrors({})
  }, [existing])

  if (!isNew && !existing) {
    return <OrderPageFrame><EmptyOrderPage onBack={() => navigate('/admin/orders')} /></OrderPageFrame>
  }

  const save = (event) => {
    event.preventDefault()

    const nextErrors = validateOrderForm(form)
    setErrors(nextErrors)

    if (Object.keys(nextErrors).length > 0) {
      showError('Please fix the highlighted fields')
      return
    }

    if (isNew) {
      const order = buildOrder(form, products, {
        id: `o${Date.now()}`,
        history: [statusHistoryEntry(form.status)],
      })
      saveOrders([order, ...getOrders()])
      showSuccess('Order logged successfully')
      navigate('/admin/orders')
      return
    }

    const base = normalizeOrder(existing)
    const history = base.status === form.status
      ? base.history
      : [...base.history, statusHistoryEntry(form.status)]

    const updatedOrder = { ...buildOrder(form, products, base), history }

    saveOrders(getOrders().map((item) => (item.id === orderId ? updatedOrder : item)))
    showSuccess('Order updated successfully')
    navigate(`/admin/orders/${orderId}`)
  }

  return (
    <OrderPageFrame>
      <OrderPageHeader
        title={isNew ? 'Log new order' : `Edit ${orderId}`}
        description={isNew
          ? 'Record a customer order with contact, payment and delivery details.'
          : 'Update the customer, pricing, payment, delivery and fulfilment details.'}
        backLabel={isNew ? 'Back to orders' : 'Back to order'}
        onBack={() => navigate(isNew ? '/admin/orders' : `/admin/orders/${orderId}`)}
        action={<button type="submit" form="order-form" className="inline-flex items-center gap-2 rounded-md accent-bg px-3 py-2 text-xs font-medium text-white accent-hover-bg">
          <Save className="h-3.5 w-3.5" /> {isNew ? 'Log order' : 'Save changes'}</button>}
      />
      <form id="order-form" onSubmit={save} noValidate className="border border-gray-200 bg-white rounded-lg p-4 sm:p-6">
        <OrderFormFields form={form} setForm={setForm} products={products} errors={errors} />
      </form>
    </OrderPageFrame>
  )
}

function OrderPageFrame({ children }) {
  return <main className="w-full flex-1 px-4 py-5 sm:px-6">{children}</main>
}

function OrderPageHeader({ title, description, backLabel, onBack, action }) {
  return <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
    <div>
      <button type="button" onClick={onBack} className="mb-3 inline-flex items-center gap-2 text-xs text-gray-500 accent-hover-text">
        <ArrowLeft className="h-3.5 w-3.5" /> {backLabel}</button>
        <p className="text-[11px] font-medium  tracking-wide text-gray-500"></p>
        <h1 className="text-xl font-semibold text-gray-800 sm:text-2xl">{title}</h1>
        <p className="mt-1 text-xs text-gray-500">{description}</p>
        </div>{action}</div>
}

function EmptyOrderPage({ onBack }) {
  return <div className="border border-gray-200 rounded-lg bg-white p-8 text-center">
          <ClipboardList className="mx-auto h-8 w-8 text-gray-300" />
          <h1 className="mt-3 text-base font-semibold text-gray-700">Order not found</h1>
          <button type="button" onClick={onBack} className="mt-4 text-xs font-medium accent-text hover:underline">Return to orders</button>
          </div>
}

function DetailBlock({ label, value }) {
  return <div>
    <p className="text-[11px] tracking-wide text-gray-400">{label}</p>
    <p className="mt-1 text-sm font-medium text-gray-700">{value}</p>
    </div>
}

function DetailLine({ label, value }) {
  return <div className="flex items-center justify-between gap-3 border-b border-gray-50 pb-2 last:border-0">
    <span className="text-gray-400">{label}</span>
    <span className="truncate font-medium text-gray-700">{value}</span>
    </div>
}

function Field({ label, children, error, className = '' }) {
  return (
    <label className={`block min-w-0 ${className}`}>
      <span className="text-xs font-semibold text-gray-500" >
        {label}
      </span>
      {children}
      {error && <span className="mt-1 block text-[10px] font-medium text-red-600">{error}</span>}
    </label>
  )
}
