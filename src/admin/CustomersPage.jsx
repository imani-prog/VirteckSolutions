import { useMemo, useState } from 'react'
import {
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  ClipboardList,
  Download,
  Eye,
  Mail,
  Phone,
  Search,
  ShoppingBag,
  Star,
  TrendingUp,
  Users,
  Wallet,
} from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { getOrders } from './adminStore'
import { formatKes } from '../config'

const FALLBACK_CUSTOMERS = [
  { name: 'Brian Otieno', phone: '+254 712 345 678', orders: 3, totalSpent: 118500, lastOrder: '2026-09-20' },
  { name: 'Faith Wanjiru', phone: '+254 722 987 654', orders: 2, totalSpent: 84000, lastOrder: '2026-09-19' },
  { name: 'Kevin Mutiso', phone: '+254 733 112 233', orders: 1, totalSpent: 5500, lastOrder: '2026-09-18' },
  { name: 'Aisha Noor', phone: '+254 701 556 789', orders: 4, totalSpent: 196000, lastOrder: '2026-09-17' },
  { name: 'Dennis Kiprono', phone: '+254 745 667 889', orders: 1, totalSpent: 28500, lastOrder: '2026-09-14' },
]

const VIP_THRESHOLD = 100000
const SEGMENT_FILTERS = ['all', 'New', 'Repeat', 'VIP', 'At risk']
const CUSTOMER_NOTES_KEY = 'Virteck-admin-customer-notes'
const CUSTOMER_PHONE_NUMBERS = {
  'Brian Otieno': '+254 712 345 678',
  'Mary Wanjiku': '+254 701 234 567',
  'Kevin Mwangi': '+254 733 112 233',
  'Faith Achieng': '+254 722 987 654',
  'Daniel Kamau': '+254 745 667 889',
  'Grace Njeri': '+254 711 456 789',
  'Samuel Kiptoo': '+254 723 345 678',
  'Lucy Wambui': '+254 734 567 890',
  'James Ochieng': '+254 706 789 012',
  'Esther Naliaka': '+254 790 123 456',
  'Peter Kamau': '+254 715 234 567',
  'Sarah Muthoni': '+254 724 345 678',
  'John Omondi': '+254 735 456 789',
  'Alice Wairimu': '+254 707 567 890',
  'Michael Otieno': '+254 796 678 901',
  'Catherine Njoroge': '+254 716 789 012',
  'David Kiprop': '+254 725 890 123',
  'Ruth Akinyi': '+254 736 901 234',
  'Thomas Mwangi': '+254 708 012 345',
  'Beatrice Wambui': '+254 797 123 456',
}
const CUSTOMER_EMAILS = {
  'Brian Otieno': 'brian.otieno@example.com',
  'Mary Wanjiku': 'mary.wanjiku@example.com',
  'Kevin Mwangi': 'kevin.mwangi@example.com',
  'Faith Achieng': 'faith.achieng@example.com',
  'Daniel Kamau': 'daniel.kamau@example.com',
  'Grace Njeri': 'grace.njeri@example.com',
  'Samuel Kiptoo': 'samuel.kiptoo@example.com',
  'Lucy Wambui': 'lucy.wambui@example.com',
  'James Ochieng': 'james.ochieng@example.com',
  'Esther Naliaka': 'esther.naliaka@example.com',
  'Peter Kamau': 'peter.kamau@example.com',
  'Sarah Muthoni': 'sarah.muthoni@example.com',
  'John Omondi': 'john.omondi@example.com',
  'Alice Wairimu': 'alice.wairimu@example.com',
  'Michael Otieno': 'michael.otieno@example.com',
  'Catherine Njoroge': 'catherine.njoroge@example.com',
  'David Kiprop': 'david.kiprop@example.com',
  'Ruth Akinyi': 'ruth.akinyi@example.com',
  'Thomas Mwangi': 'thomas.mwangi@example.com',
  'Beatrice Wambui': 'beatrice.wambui@example.com',
}

function initialsFor(name) {
  const parts = String(name).trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return '?'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
}

function segmentFor(customer) {
  if (customer.segment === 'At risk') return { label: 'At risk', bg: '#FEE2E2', color: '#B91C1C' }
  if (customer.totalSpent >= VIP_THRESHOLD) return { label: 'VIP', bg: '#FEF3C7', color: '#B45309' }
  if (customer.orders > 1) return { label: 'Repeat', bg: '#DBEAFE', color: '#1D4ED8' }
  return { label: 'New', bg: '#F3F4F6', color: '#374151' }
}

function getCustomerLifecycle(customer, referenceDate) {
  if (customer.orders <= 1 || !customer.lastOrder || !referenceDate) return segmentFor(customer)
  const daysSinceOrder = Math.max(0, (referenceDate.getTime() - new Date(`${customer.lastOrder}T00:00:00`).getTime()) / 86400000)
  return segmentFor({ ...customer, segment: daysSinceOrder >= 45 ? 'At risk' : undefined })
}

function loadCustomerNotes() {
  try {
    return JSON.parse(localStorage.getItem(CUSTOMER_NOTES_KEY) || '{}')
  } catch {
    return {}
  }
}

function saveCustomerNotes(notes) {
  try {
    localStorage.setItem(CUSTOMER_NOTES_KEY, JSON.stringify(notes))
  } catch {
    // Notes remain available for the current session if storage is unavailable.
  }
}

function orderValue(order) {
  return Number(order.amount) || (Number(order.unitPrice || 0) * Number(order.quantity || 1)) + Number(order.deliveryFee || 0)
}

function buildCustomers(orders) {
  if (orders.length === 0) {
    return FALLBACK_CUSTOMERS.map((customer) => ({
      ...customer,
      email: CUSTOMER_EMAILS[customer.name] || '',
    }))
  }

  const map = {}
  orders.forEach((order) => {
    const name = order.customer || 'Unnamed customer'
    if (!map[name]) {
      map[name] = {
        name,
        phone: order.phone || CUSTOMER_PHONE_NUMBERS[name] || '—',
        email: order.email || CUSTOMER_EMAILS[name] || '',
        orders: 0,
        totalSpent: 0,
        lastOrder: order.date || '',
        lastStatus: order.status || 'Pending',
      }
    }
    const customer = map[name]
    customer.orders += 1
    customer.totalSpent += orderValue(order)
    if (order.phone) customer.phone = order.phone
    if (order.email) customer.email = order.email
    if ((order.date || '') > customer.lastOrder) {
      customer.lastOrder = order.date || ''
      customer.lastStatus = order.status || 'Pending'
    }
  })

  return Object.values(map)
}

function exportCustomersCsv(customers) {
  const headers = ['Customer', 'Phone', 'Email', 'Orders', 'Total spent', 'Last order', 'Segment']
  const cell = (value) => `"${String(value ?? '').replace(/"/g, '""')}"`
  const rows = customers.map((customer) => [
    customer.name, customer.phone, customer.email, customer.orders, customer.totalSpent,
    customer.lastOrder, segmentFor(customer).label,
  ])
  const csv = [headers, ...rows].map((row) => row.map(cell).join(',')).join('\n')
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }))
  const link = document.createElement('a')
  link.href = url
  link.download = 'customers.csv'
  link.click()
  URL.revokeObjectURL(url)
}

function StatCard({ icon: Icon, iconClassName, value, label, detail }) {
  return (
    <div className="flex min-w-0 items-start gap-2.5 rounded-lg border border-gray-200 px-3 py-2.5">
      <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${iconClassName}`} />
      <div className="min-w-0 flex-1">
        <p className="wrap-break-word text-lg font-semibold leading-tight">{value}</p>
        <p className="mt-0.5 wrap-break-word text-[11px] font-medium text-gray-600">{label}</p>
        {detail && <p className="mt-1 wrap-break-word text-[10px] text-gray-400">{detail}</p>}
      </div>
    </div>
  )
}

function SegmentBadge({ customer, referenceDate }) {
  const segment = referenceDate ? getCustomerLifecycle(customer, referenceDate) : segmentFor(customer)
  return <span className="inline-flex rounded-full px-2 py-0.5 text-[10px] font-medium" style={{color: segment.color }}>{segment.label}</span>
}

function CustomerIdentity({ customer }) {
  return (
    <div className="flex min-w-0 items-center gap-2.5">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center border border-gray-300 rounded-full text-[10px] font-semibold">
        {initialsFor(customer.name)}
      </span>
      <div className="min-w-0">
        <p className="truncate text-xs font-medium">{customer.name}</p>
      </div>
    </div>
  )
}

function SortHeader({ label, sortKey, sort, onSort, align = 'left' }) {
  return (
    <th className={`cursor-pointer select-none px-3 py-2.5 font-semibold text-gray-500 ${align === 'right' ? 'text-right' : 'text-left'}`} onClick={() => onSort(sortKey)}>
      <span className={`inline-flex items-center gap-1 ${align === 'right' ? 'flex-row-reverse' : ''}`}>
        {label}
        {sort.key === sortKey && (sort.direction === 'asc' ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />)}
      </span>
    </th>
  )
}

export default function CustomersPage() {
  const navigate = useNavigate()
  const orders = getOrders()
  const referenceDate = useMemo(() => {
    const dates = orders.map((order) => new Date(`${String(order.date || '').slice(0, 10)}T00:00:00`)).filter((date) => !Number.isNaN(date.getTime()))
    return dates.sort((a, b) => b - a)[0] || new Date()
  }, [orders])
  const customers = useMemo(() => buildCustomers(orders).map((customer) => ({
    ...customer,
    segment: getCustomerLifecycle(customer, referenceDate).label,
  })), [orders, referenceDate])
  const [query, setQuery] = useState('')
  const [segmentFilter, setSegmentFilter] = useState('all')
  const [sort, setSort] = useState({ key: 'totalSpent', direction: 'desc' })

  const stats = useMemo(() => {
    const repeat = customers.filter((customer) => customer.orders > 1).length
    const revenue = customers.reduce((sum, customer) => sum + customer.totalSpent, 0)
    const orderCount = customers.reduce((sum, customer) => sum + customer.orders, 0)
    const vip = customers.filter((customer) => customer.segment === 'VIP').length
    const atRisk = customers.filter((customer) => customer.segment === 'At risk').length
    return {
      total: customers.length,
      repeat,
      revenue,
      vip,
      atRisk,
      repeatRate: customers.length ? Math.round((repeat / customers.length) * 100) : 0,
      avgOrderValue: orderCount ? revenue / orderCount : 0,
    }
  }, [customers])

  const filteredCustomers = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()
    return [...customers]
      .filter((customer) => {
        if (segmentFilter !== 'all' && customer.segment !== segmentFilter) return false
        return !normalizedQuery || [customer.name, customer.phone, customer.email].join(' ').toLowerCase().includes(normalizedQuery)
      })
      .sort((a, b) => {
        const first = ['orders', 'totalSpent'].includes(sort.key) ? a[sort.key] : String(a[sort.key] || '').toLowerCase()
        const second = ['orders', 'totalSpent'].includes(sort.key) ? b[sort.key] : String(b[sort.key] || '').toLowerCase()
        if (first === second) return 0
        return (first < second ? -1 : 1) * (sort.direction === 'asc' ? 1 : -1)
      })
  }, [customers, query, segmentFilter, sort])

  const toggleSort = (key) => setSort((current) => current.key === key
    ? { key, direction: current.direction === 'asc' ? 'desc' : 'asc' }
    : { key, direction: 'asc' })
  const hasActiveFilters = query.trim() || segmentFilter !== 'all'

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold sm:text-2xl">Customers</h1>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={() => exportCustomersCsv(filteredCustomers)} className="inline-flex items-center gap-1.5 rounded-md border border-gray-300 px-3 py-2 text-xs font-medium hover:bg-gray-50">
            <Download className="h-3.5 w-3.5" /> Export
          </button>
          <button type="button" onClick={() => navigate('/admin/orders/new')} className="inline-flex items-center gap-1.5 rounded-md px-3 py-2 text-xs font-medium text-white hover:opacity-90" style={{ backgroundColor: 'var(--color-signal)' }}>
            <ShoppingBag className="h-3.5 w-3.5" /> New order
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 lg:grid-cols-5">
        <StatCard icon={Users} iconClassName=" accent-text" value={stats.total} label="Total customers" detail={`${stats.atRisk} at-risk account${stats.atRisk === 1 ? '' : 's'}`} />
        <StatCard icon={Star} iconClassName=" accent-text" value={`${stats.repeatRate}%`} label="Repeat rate" detail={`${stats.repeat} returning customer${stats.repeat === 1 ? '' : 's'}`} />
        <StatCard icon={Wallet} iconClassName=" accent-text" value={formatKes(stats.revenue)} label="Total revenue" detail="Across all orders" />
        <StatCard icon={TrendingUp} iconClassName=" accent-text" value={formatKes(Math.round(stats.avgOrderValue || 0))} label="Avg. order value" detail="Per completed order" />
        <StatCard icon={Star} iconClassName=" accent-text" value={stats.vip} label="VIP customers" detail="High-value accounts" />
      </div>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="relative flex-1 sm:max-w-sm">
          <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gray-400" />
          <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search name, phone or email..." className="h-9 w-full rounded-md border border-gray-200 bg-transparent pl-8 pr-3 text-xs outline-none accent-focus" />
        </div>
        <select value={segmentFilter} onChange={(event) => setSegmentFilter(event.target.value)} aria-label="Filter customers by segment" className="h-9 rounded-md border border-gray-200 bg-transparent px-2.5 text-xs outline-none accent-focus">
          {SEGMENT_FILTERS.map((segment) => <option key={segment} value={segment}>{segment === 'all' ? 'All segments' : segment}</option>)}
        </select>
        {hasActiveFilters && <button type="button" onClick={() => { setQuery(''); setSegmentFilter('all') }} className="text-xs font-medium accent-text hover:underline">Clear filters</button>}
        <span className="text-[11px] text-gray-400 sm:ml-auto">{filteredCustomers.length} of {customers.length} customers</span>
      </div>

      <div className="overflow-x-auto rounded-lg border border-gray-200">
        <table className="w-full min-w-295 text-left text-xs">
          <thead><tr className="border-b border-gray-200" style={{ backgroundColor: 'var(--color-gray-100)' }}>
            <SortHeader label="Customer" sortKey="name" sort={sort} onSort={toggleSort} />
            <th className="px-3 py-2.5 font-semibold text-gray-500">Phone</th>
            <th className="px-3 py-2.5 font-semibold text-gray-500">Email</th>
            <SortHeader label="Orders" sortKey="orders" sort={sort} onSort={toggleSort} align="right" />
            <SortHeader label="Total spent" sortKey="totalSpent" sort={sort} onSort={toggleSort} align="right" />
            <SortHeader label="Last order" sortKey="lastOrder" sort={sort} onSort={toggleSort} />
            <th className="px-3 py-2.5 font-semibold text-gray-500">Status</th>
            <th className="px-3 py-2.5 font-semibold text-gray-500">Segment</th>
            <th className="px-3 py-2.5 text-right font-semibold text-gray-500">Actions</th>
          </tr></thead>
          <tbody>
            {filteredCustomers.length === 0 ? (
              <tr><td colSpan={9} className="px-3 py-12 text-center"><Users className="mx-auto mb-2 h-6 w-6 text-gray-300" /><p className="text-xs font-medium text-gray-600">No customers found</p><p className="mt-0.5 text-[11px] text-gray-400">Try adjusting your search or segment filter.</p></td></tr>
            ) : filteredCustomers.map((customer) => (
              <tr key={customer.name} className="border-b border-gray-100 last:border-0 hover:bg-gray-50/60">
                <td className="px-3 py-2.5"><CustomerIdentity customer={customer} /></td>
                <td className="px-3 py-2.5 text-gray-500">{customer.phone}</td>
                <td className="max-w-42.5 truncate px-3 py-2.5 text-gray-500" title={customer.email}>{customer.email || '—'}</td>
                <td className="px-3 py-2.5 text-right text-gray-600">{customer.orders}</td>
                <td className="px-3 py-2.5 text-right font-medium" style={{ color: 'var(--color-text)' }}>{formatKes(customer.totalSpent)}</td>
                <td className="px-3 py-2.5 text-gray-500">{customer.lastOrder || '—'}</td>
                <td className="px-3 py-2.5 text-gray-500">{customer.lastStatus || '—'}</td>
                <td className="px-3 py-2.5"><SegmentBadge customer={customer} referenceDate={referenceDate} /></td>
                <td className="px-3 py-2.5">
                  <div className="flex justify-end gap-1">
                  <Link to={`/admin/customers/${encodeURIComponent(customer.name)}`} className="inline-flex items-center gap-1 rounded-md border border-gray-200 px-2 py-1 text-[10px] font-medium text-gray-600 accent-hover-bg hover:text-white accent-hover-border hover:font-medium">
                  <Eye className="h-3 w-3" /> View</Link>
                  {customer.phone !== '—' && <a href={`tel:${customer.phone}`} className="inline-flex items-center gap-1 rounded-md border border-gray-200 px-2 py-1 text-[10px] font-medium text-gray-600 accent-hover-bg hover:text-white accent-hover-border hover:font-medium">
                  <Phone className="h-3 w-3" /> Call</a>}
                  {customer.email && <a href={`mailto:${customer.email}`} className="inline-flex items-center gap-1 rounded-md border border-gray-200 px-2 py-1 text-[10px] font-medium text-gray-600 accent-hover-bg hover:text-white accent-hover-border hover:font-medium">
                  <Mail className="h-3 w-3" /> Email</a>}
                  <button type="button" onClick={() => navigate('/admin/orders/new')} className="inline-flex items-center gap-1 rounded-md border border-gray-200 px-2 py-1 text-[10px] font-medium text-gray-600 accent-hover-bg hover:text-white accent-hover-border hover:font-medium cursor-pointer">
                  <ShoppingBag className="h-3 w-3" /> Order</button>
                </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export function CustomerDetailsPage() {
  const { customerId } = useParams()
  const navigate = useNavigate()
  const orders = getOrders()
  const customerName = decodeURIComponent(customerId || '')
  const customerOrders = orders.filter((order) => order.customer === customerName).sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')))
  const [notes, setNotes] = useState(() => loadCustomerNotes()[customerName] || '')
  const [notesSaved, setNotesSaved] = useState(false)

  if (customerOrders.length === 0) {
    const fallback = FALLBACK_CUSTOMERS.find((customer) => customer.name === customerName)
    if (!fallback) return <CustomerNotFound onBack={() => navigate('/admin/customers')} />
  }

  const customer = customerOrders.length > 0 ? buildCustomers(customerOrders)[0] : FALLBACK_CUSTOMERS.find((item) => item.name === customerName)
  const totalSpent = customerOrders.reduce((sum, order) => sum + orderValue(order), 0) || customer.totalSpent
  const average = customerOrders.length ? totalSpent / customerOrders.length : customer.totalSpent / Math.max(customer.orders, 1)
  const customerReferenceDate = customerOrders.length
    ? new Date(`${String(customerOrders[0].date || '').slice(0, 10)}T00:00:00`)
    : new Date()

  return (
    <main className="w-full flex-1 px-4 py-5 sm:px-6">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <button type="button" onClick={() => navigate('/admin/customers')} className="mb-3 inline-flex items-center gap-2 text-xs text-gray-500 accent-hover-text"><ArrowLeft className="h-3.5 w-3.5" /> Back to customers</button>
          <h1 className="text-xl font-semibold text-gray-800 sm:text-2xl">Customer account</h1>
          <p className="mt-1 text-xs text-gray-500">Review profile, activity and order history.</p>
        </div>
        <button type="button" onClick={() => navigate('/admin/orders/new')} className="inline-flex items-center gap-2 rounded-md accent-bg px-3 py-2 text-xs font-medium text-white accent-hover-bg"><ShoppingBag className="h-3.5 w-3.5" /> Create order</button>
      </div>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,0.8fr)_minmax(0,1.7fr)]">
        <aside className="space-y-4">
          <section className="rounded-lg border border-gray-200 bg-white p-4">
            <div className="flex items-center gap-3"><span className="flex h-12 w-12 items-center justify-center rounded-full text-sm font-semibold text-white" style={{ backgroundColor: 'var(--color-signal)' }}>{initialsFor(customer.name)}</span><div className="min-w-0"><h2 className="truncate text-sm font-semibold text-gray-800">{customer.name}</h2><SegmentBadge customer={customer} referenceDate={customerReferenceDate} /></div></div>
            <div className="mt-4 space-y-2.5 border-t border-gray-100 pt-4 text-xs">
              <DetailRow icon={Phone} label="Phone" value={customer.phone} href={customer.phone !== '—' ? `tel:${customer.phone}` : undefined} />
              <DetailRow icon={Mail} label="Email" value={customer.email || 'Not captured'} href={customer.email ? `mailto:${customer.email}` : undefined} />
              <DetailRow icon={ClipboardList} label="Last order" value={customer.lastOrder || '—'} />
            </div>
          </section>
          <section className="grid grid-cols-2 gap-2">
            <MiniMetric label="Orders" value={customer.orders} />
            <MiniMetric label="Total spent" value={formatKes(totalSpent)} />
            <MiniMetric label="Avg. order" value={formatKes(Math.round(average))} />
            <MiniMetric label="Account tier" value={segmentFor(customer).label} />
          </section>
          <section className="rounded-lg border border-gray-200 bg-white p-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-xs font-semibold tracking-wide text-gray-800">CRM notes</h2>
              {notesSaved && <span className="text-[10px] text-emerald-600">Saved</span>}
            </div>
            <textarea
              value={notes}
              onChange={(event) => {
                setNotes(event.target.value)
                setNotesSaved(false)
              }}
              rows={4}
              placeholder="Add preferences, follow-up reminders or support context..."
              className="mt-2 w-full resize-y rounded-md border border-gray-200 px-2.5 py-2 text-xs outline-none accent-focus"
            />
            <button
              type="button"
              onClick={() => {
                const allNotes = loadCustomerNotes()
                allNotes[customerName] = notes.trim()
                saveCustomerNotes(allNotes)
                setNotesSaved(true)
              }}
              className="mt-2 rounded-md px-2.5 py-1.5 text-[11px] font-medium text-white accent-bg accent-hover-bg"
            >
              Save notes
            </button>
          </section>
        </aside>

        <section className="rounded-lg border border-gray-200 bg-white">
          <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3"><div><h2 className="text-sm font-semibold text-gray-800">Order history</h2><p className="mt-0.5 text-[11px] text-gray-400">{customerOrders.length} recorded order{customerOrders.length === 1 ? '' : 's'}</p></div><Link to="/admin/orders" className="text-xs font-medium accent-text hover:underline">View all orders</Link></div>
          {customerOrders.length === 0 ? <p className="p-8 text-center text-xs text-gray-500">No order history is available for this account.</p> : <div className="divide-y divide-gray-100">{customerOrders.map((order) => <Link key={order.id} to={`/admin/orders/${order.id}`} className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-gray-50"><div className="min-w-0"><p className="truncate text-xs font-medium text-gray-700">{order.product || 'Order'} <span className="font-normal text-gray-400">· {order.id}</span></p><p className="mt-1 text-[10px] text-gray-400">{order.date || 'No date'} · {order.status || 'Pending'}</p></div><span className="shrink-0 text-xs font-semibold text-gray-700">{formatKes(orderValue(order))}</span></Link>)}</div>}
        </section>
      </div>
    </main>
  )
}

function DetailRow({ icon: Icon, label, value, href }) {
  const content = href ? <a href={href} className="font-medium text-gray-700 accent-hover-text">{value}</a> : <span className="font-medium text-gray-700">{value}</span>
  return <div className="flex items-center gap-2"><Icon className="h-3.5 w-3.5 shrink-0 text-gray-400" /><span className="text-gray-400">{label}</span><span className="ml-auto truncate">{content}</span></div>
}

function MiniMetric({ label, value }) {
  return <div className="rounded-lg border border-gray-200 bg-white p-3"><p className="text-[10px] text-gray-400">{label}</p><p className="mt-1 truncate text-sm font-semibold text-gray-700">{value}</p></div>
}

function CustomerNotFound({ onBack }) {
  return <main className="w-full flex-1 px-4 py-5 sm:px-6"><div className="rounded-lg border border-gray-200 bg-white p-10 text-center"><Users className="mx-auto h-8 w-8 text-gray-300" /><h1 className="mt-3 text-sm font-semibold text-gray-700">Customer not found</h1><button type="button" onClick={onBack} className="mt-4 text-xs font-medium accent-text hover:underline">Return to customers</button></div></main>
}
