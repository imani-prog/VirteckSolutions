import { useMemo, useState } from 'react'
import { Users, Star, Search, ChevronUp, ChevronDown, Wallet, TrendingUp } from 'lucide-react'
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

function initialsFor(name) {
  const parts = String(name).trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return '?'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
}

function segmentFor(customer) {
  if (customer.totalSpent >= VIP_THRESHOLD) return { label: 'VIP', bg: '#FEF3C7', color: '#B45309' }
  if (customer.orders > 1) return { label: 'Repeat', bg: '#DBEAFE', color: '#1D4ED8' }
  return { label: 'New', bg: '#F3F4F6', color: '#374151' }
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

const SEGMENT_FILTERS = ['all', 'New', 'Repeat', 'VIP']

export default function CustomersPage() {
  const orders = getOrders()

  const [query, setQuery] = useState('')
  const [segmentFilter, setSegmentFilter] = useState('all')
  const [sort, setSort] = useState({ key: 'totalSpent', direction: 'desc' })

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

  /* ------------------------------------------------------------
   * Stats
   * ------------------------------------------------------------ */
  const stats = useMemo(() => {
    const repeat = customers.filter((c) => c.orders > 1).length
    const revenue = customers.reduce((sum, c) => sum + c.totalSpent, 0)
    const avgOrderValue =
      customers.length > 0
        ? revenue / customers.reduce((sum, c) => sum + c.orders, 0)
        : 0

    return { total: customers.length, repeat, revenue, avgOrderValue }
  }, [customers])

  /* ------------------------------------------------------------
   * Filtering + sorting
   * ------------------------------------------------------------ */
  const filteredCustomers = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()

    let list = customers.filter((c) => {
      if (segmentFilter !== 'all' && segmentFor(c).label !== segmentFilter) return false
      if (!normalizedQuery) return true
      return [c.name, c.phone].filter(Boolean).join(' ').toLowerCase().includes(normalizedQuery)
    })

    list = [...list].sort((a, b) => {
      let aVal
      let bVal

      if (sort.key === 'orders' || sort.key === 'totalSpent') {
        aVal = a[sort.key]
        bVal = b[sort.key]
      } else {
        aVal = String(a[sort.key] || '').toLowerCase()
        bVal = String(b[sort.key] || '').toLowerCase()
      }

      if (aVal < bVal) return sort.direction === 'asc' ? -1 : 1
      if (aVal > bVal) return sort.direction === 'asc' ? 1 : -1
      return 0
    })

    return list
  }, [customers, query, segmentFilter, sort])

  const toggleSort = (key) => {
    setSort((current) =>
      current.key === key
        ? { key, direction: current.direction === 'asc' ? 'desc' : 'asc' }
        : { key, direction: 'asc' },
    )
  }

  const SortHeader = ({ label, sortKey, align = 'left' }) => (
    <th
      className={`cursor-pointer select-none px-3 py-2.5 font-semibold text-gray-500 ${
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

  const hasActiveFilters = query.trim() || segmentFilter !== 'all'

  const clearFilters = () => {
    setQuery('')
    setSegmentFilter('all')
  }

  const usingFallback = orders.length === 0

  return (
    <div>
      <h1 className="text-xl font-semibold sm:text-2xl" style={{ color: 'var(--color-text)' }}>
        Customers
      </h1>
      <p className="mt-1 text-sm" style={{ color: 'var(--color-text-soft)' }}>
        {usingFallback ? 'Sample customers shown until orders are logged.' : 'Built from customer names on your logged orders.'}
      </p>

      {/* Stat cards */}
      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard
          icon={Users}
          iconClassName="text-[color:var(--color-signal)]"
          value={stats.total}
          label="Total customers"
        />
        <StatCard icon={Star} iconClassName="text-blue-600" value={stats.repeat} label="Repeat customers" />
        <StatCard icon={Wallet} iconClassName="text-green-600" value={formatKes(stats.revenue)} label="Total revenue" />
        <StatCard
          icon={TrendingUp}
          iconClassName="text-amber-600"
          value={formatKes(Math.round(stats.avgOrderValue || 0))}
          label="Avg order value"
        />
      </div>

      {/* Filters */}
      <div className="mt-5 flex flex-col gap-2.5 sm:flex-row sm:items-center">
        <div className="relative flex-1 sm:max-w-xs">
          <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gray-400" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search customers..."
            className="h-9 w-full rounded-md border border-gray-200 bg-transparent pl-8 pr-3 text-xs outline-none transition-colors focus:border-orange-500"
            style={{ color: 'var(--color-text)' }}
          />
        </div>

        <select
          value={segmentFilter}
          onChange={(event) => setSegmentFilter(event.target.value)}
          className="h-9 rounded-md border border-gray-200 bg-transparent px-2.5 text-xs outline-none focus:border-orange-500"
          style={{ color: 'var(--color-text)' }}
        >
          {SEGMENT_FILTERS.map((s) => (
            <option key={s} value={s}>
              {s === 'all' ? 'All segments' : s}
            </option>
          ))}
        </select>

        {hasActiveFilters && (
          <button type="button" onClick={clearFilters} className="text-xs font-medium text-orange-600 hover:underline">
            Clear filters
          </button>
        )}

        <span className="ml-auto text-[11px] text-gray-400">
          {filteredCustomers.length} of {customers.length} customers
        </span>
      </div>

      {/* Table */}
      <div className="mt-4 overflow-x-auto rounded-lg border border-gray-200">
        <table className="w-full min-w-160 text-left text-xs">
          <thead>
            <tr className="border-b border-gray-200" style={{ backgroundColor: 'var(--color-gray-100)' }}>
              <SortHeader label="Customer" sortKey="name" />
              <th className="px-3 py-2.5 font-semibold text-gray-500">Phone</th>
              <SortHeader label="Orders" sortKey="orders" align="right" />
              <SortHeader label="Total spent" sortKey="totalSpent" align="right" />
              <SortHeader label="Last order" sortKey="lastOrder" />
              <th className="px-3 py-2.5 font-semibold text-gray-500">Segment</th>
            </tr>
          </thead>

          <tbody>
            {filteredCustomers.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-3 py-10 text-center">
                  <Users className="mx-auto mb-2 h-6 w-6 text-gray-300" />
                  <p className="text-xs font-medium text-gray-600">No customers found</p>
                  <p className="mt-0.5 text-[11px] text-gray-400">Try adjusting your search or filters</p>
                </td>
              </tr>
            ) : (
              filteredCustomers.map((c) => {
                const segment = segmentFor(c)

                return (
                  <tr key={c.name} className="border-b border-gray-100 last:border-0 hover:bg-gray-50/60">
                    <td className="px-3 py-2">
                      <div className="flex items-center gap-2.5">
                        <span
                          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold text-white"
                          style={{ backgroundColor: 'var(--color-signal)' }}
                        >
                          {initialsFor(c.name)}
                        </span>
                        <p className="truncate font-medium" style={{ color: 'var(--color-text)' }}>
                          {c.name}
                        </p>
                      </div>
                    </td>
                    <td className="px-3 py-2 text-gray-500">{c.phone}</td>
                    <td className="px-3 py-2 text-right text-gray-600">{c.orders}</td>
                    <td className="px-3 py-2 text-right font-medium" style={{ color: 'var(--color-text)' }}>
                      {formatKes(c.totalSpent)}
                    </td>
                    <td className="px-3 py-2 text-gray-500">{c.lastOrder}</td>
                    <td className="px-3 py-2">
                      <span
                        className="rounded-full px-2 py-0.5 text-[10px] font-medium"
                        style={{ backgroundColor: segment.bg, color: segment.color }}
                      >
                        {segment.label}
                      </span>
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>

      <div
        className="mt-4 rounded-lg border border-gray-200 p-3.5 text-xs"
        style={{ backgroundColor: 'var(--color-paper-raised)', color: 'var(--color-text-soft)' }}
      >
        Phone numbers aren't captured in the order log yet — add a phone field to the order form once you want this filled in automatically.
      </div>
    </div>
  )
}