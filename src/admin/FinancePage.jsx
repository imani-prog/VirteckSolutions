import { useMemo, useState } from 'react'
import {
  Wallet,
  TrendingUp,
  Hourglass,
  Clock3,
  Receipt,
  ReceiptText,
  Target,
  Search,
  ChevronUp,
  ChevronDown,
  CheckCircle2,
  XCircle,
  ArrowDownRight,
  ArrowLeftRight,
  CreditCard,
  Banknote,
  Landmark,
} from 'lucide-react'
import {
  ComposedChart,
  Bar,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts'
import { getOrders } from './adminStore'
import { formatKes } from '../config'

/*
 * Weekly revenue and order data for the full year.
 *
 * The chart uses weekly data points, but the X-axis only displays
 * 12 evenly-spaced month labels so the chart remains clean.
 */
const FULL_YEAR_REVENUE = [
  { date: '2026-01-01', revenue: 72000, orders: 4 },
  { date: '2026-01-08', revenue: 86000, orders: 5 },
  { date: '2026-01-15', revenue: 69000, orders: 3 },
  { date: '2026-01-22', revenue: 91000, orders: 4 },
  { date: '2026-01-29', revenue: 78000, orders: 4 },

  { date: '2026-02-05', revenue: 94000, orders: 5 },
  { date: '2026-02-12', revenue: 88000, orders: 4 },
  { date: '2026-02-19', revenue: 97000, orders: 4 },
  { date: '2026-02-26', revenue: 79000, orders: 3 },

  { date: '2026-03-05', revenue: 105000, orders: 5 },
  { date: '2026-03-12', revenue: 98000, orders: 5 },
  { date: '2026-03-19', revenue: 112000, orders: 6 },
  { date: '2026-03-26', revenue: 86000, orders: 4 },

  { date: '2026-04-02', revenue: 101000, orders: 5 },
  { date: '2026-04-09', revenue: 109000, orders: 5 },
  { date: '2026-04-16', revenue: 97000, orders: 4 },
  { date: '2026-04-23', revenue: 114000, orders: 6 },
  { date: '2026-04-30', revenue: 99000, orders: 5 },

  { date: '2026-05-07', revenue: 121000, orders: 6 },
  { date: '2026-05-14', revenue: 134000, orders: 7 },
  { date: '2026-05-21', revenue: 118000, orders: 6 },
  { date: '2026-05-28', revenue: 137000, orders: 6 },

  { date: '2026-06-04', revenue: 108000, orders: 5 },
  { date: '2026-06-11', revenue: 126000, orders: 6 },
  { date: '2026-06-18', revenue: 119000, orders: 5 },
  { date: '2026-06-25', revenue: 115000, orders: 6 },

  { date: '2026-07-02', revenue: 132000, orders: 6 },
  { date: '2026-07-09', revenue: 148000, orders: 7 },
  { date: '2026-07-16', revenue: 139000, orders: 7 },
  { date: '2026-07-23', revenue: 156000, orders: 8 },
  { date: '2026-07-30', revenue: 141000, orders: 7 },

  { date: '2026-08-06', revenue: 152000, orders: 7 },
  { date: '2026-08-13', revenue: 161000, orders: 8 },
  { date: '2026-08-20', revenue: 146000, orders: 7 },
  { date: '2026-08-27', revenue: 175000, orders: 9 },

  { date: '2026-09-03', revenue: 158000, orders: 8 },
  { date: '2026-09-10', revenue: 169000, orders: 8 },
  { date: '2026-09-17', revenue: 181000, orders: 9 },
  { date: '2026-09-24', revenue: 172000, orders: 8 },

  { date: '2026-10-01', revenue: 176000, orders: 9 },
  { date: '2026-10-08', revenue: 188000, orders: 9 },
  { date: '2026-10-15', revenue: 195000, orders: 10 },
  { date: '2026-10-22', revenue: 184000, orders: 9 },
  { date: '2026-10-29', revenue: 201000, orders: 10 },

  { date: '2026-11-05', revenue: 193000, orders: 10 },
  { date: '2026-11-12', revenue: 214000, orders: 11 },
  { date: '2026-11-19', revenue: 207000, orders: 10 },
  { date: '2026-11-26', revenue: 221000, orders: 11 },

  { date: '2026-12-03', revenue: 218000, orders: 11 },
  { date: '2026-12-10', revenue: 237000, orders: 12 },
  { date: '2026-12-17', revenue: 251000, orders: 13 },
  { date: '2026-12-24', revenue: 278000, orders: 14 },
  { date: '2026-12-31', revenue: 246000, orders: 12 },
]

const PAYMENT_METHODS = ['M-Pesa', 'Bank Transfer', 'Cash']

const FALLBACK_TRANSACTIONS = [
  {
    id: 't1',
    customer: 'Brian Otieno',
    product: 'HP EliteBook 840 G6',
    amount: 62000,
    method: 'M-Pesa',
    status: 'Paid',
    date: '2026-09-20',
  },
  {
    id: 't2',
    customer: 'Faith Wanjiru',
    product: 'Galaxy A55 5G',
    amount: 42000,
    method: 'Bank Transfer',
    status: 'Paid',
    date: '2026-09-19',
  },
  {
    id: 't3',
    customer: 'Kevin Mutiso',
    product: 'Soundcore P40i',
    amount: 5500,
    method: 'Cash',
    status: 'Pending',
    date: '2026-09-18',
  },
  {
    id: 't4',
    customer: 'Aisha Noor',
    product: 'Hisense 55A6K TV',
    amount: 54000,
    method: 'M-Pesa',
    status: 'Paid',
    date: '2026-09-17',
  },
]

/*
 * Paystack-side payment processor metrics — separate from the
 * business's own order/revenue stats above, since these describe
 * the payment gateway's own activity.
 */
const PAYSTACK_STATS = [
  {
    label: 'Transactions',
    value: '142',
    change: '+12',
    trend: 'up',
    helper: 'processed this month',
    icon: ArrowLeftRight,
  },
  {
    label: 'Success Rate',
    value: '96.5%',
    change: '+1.2%',
    trend: 'up',
    helper: 'of attempted payments',
    icon: CheckCircle2,
  },
  {
    label: 'Failed Payments',
    value: '5',
    change: '-2',
    trend: 'down',
    helper: 'declined or expired',
    icon: XCircle,
  },
  {
    label: 'Pending Settlement',
    value: 'Ksh 84,200',
    change: null,
    trend: null,
    helper: 'awaiting payout',
    icon: Clock3,
  },
]

/*
 * Extra Paystack gateway context shown alongside the metrics:
 * monthly volume against target, the next/last settlement and sync status.
 */
const PAYSTACK_META = {
  mode: 'Live',
  volumeThisMonth: 1284500,
  volumeTarget: 1500000,
  progress: 86,
  volumeChange: '+12.8%',
  nextPayout: {
    amount: 84200,
    date: 'Thu, 22 Oct',
    method: 'Bank transfer',
    window: 'T+1 settlement',
  },
  lastPayout: {
    amount: 71400,
    date: 'Thu, 15 Oct',
  },
  lastSynced: '2 min ago',
}

const REVENUE_BY_CATEGORY = [
  { label: 'Laptops', amount: 21400, share: 44 },
  { label: 'Smartphones', amount: 16250, share: 33 },
  { label: 'TV & audio', amount: 11000, share: 23 },
]

const TRANSACTION_STATUS_FILTERS = ['all', 'Paid', 'Pending', 'Refunded']
const TRANSACTION_METHOD_FILTERS = ['all', ...PAYMENT_METHODS]
const PAYMENT_METHOD_COLORS = ['#f15a24', '#2f6fed', '#16a34a']

/*
 * Pick 12 evenly-spaced data points for the X-axis.
 *
 * The chart still contains every weekly data point.
 * Only the labels are reduced to 12 so they don't overlap.
 */
function selectEvenlySpacedItems(data, count) {
  if (data.length <= count) return data

  const items = []

  for (let i = 0; i < count; i += 1) {
    const index = Math.round((i * (data.length - 1)) / (count - 1))
    items.push(data[index])
  }

  return items
}

function formatWeekRange(value) {
  const startDate = new Date(`${value}T00:00:00`)

  const endDate = new Date(startDate)
  endDate.setDate(startDate.getDate() + 6)

  const startMonth = startDate.toLocaleDateString(undefined, { month: 'short' })
  const endMonth = endDate.toLocaleDateString(undefined, { month: 'short' })

  const startYear = startDate.getFullYear()
  const endYear = endDate.getFullYear()

  /*
   * Same month:
   * Jan 1-7, 2026
   */
  if (startDate.getMonth() === endDate.getMonth() && startYear === endYear) {
    return `${startDate.toLocaleDateString(undefined, {
      month: 'long',
    })} ${startDate.getDate()}-${endDate.getDate()}, ${endYear}`
  }

  /*
   * Different months:
   * Jan 29 - Feb 4, 2026
   */
  if (startYear === endYear) {
    return `${startMonth} ${startDate.getDate()} - ${endMonth} ${endDate.getDate()}, ${endYear}`
  }

  /*
   * Different years:
   * Dec 29, 2026 - Jan 4, 2027
   */
  return `${startMonth} ${startDate.getDate()}, ${startYear} - ${endMonth} ${endDate.getDate()}, ${endYear}`
}

function formatMonth(value) {
  return new Date(`${value}T00:00:00`).toLocaleDateString(undefined, { month: 'short' })
}

function StatCard({ icon: Icon, iconClassName, value, label }) {
  return (
    <div
      className="flex min-w-0 items-start gap-2.5 rounded-lg border border-gray-200 px-3 py-2.5"
      style={{ backgroundColor: 'var(--color-paper-raised)' }}
    >
      <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${iconClassName}`} />
      <div className="min-w-0">
        <p className="truncate text-lg font-semibold leading-tight" style={{ color: 'var(--color-text)' }}>{value}</p>
        <p className="mt-0.5 truncate text-[11px]" style={{ color: 'var(--color-text-soft)' }}>{label}</p>
      </div>
    </div>
  )
}

const TRANSACTION_STATUS_STYLES = {
  Paid: { bg: '#DCFCE7', color: '#16A34A' },
  Pending: { bg: '#FEF3C7', color: '#B45309' },
  Refunded: { bg: '#FEE2E2', color: '#DC2626' },
}

export default function FinancePage() {
  const orders = getOrders()

  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [methodFilter, setMethodFilter] = useState('all')
  const [sort, setSort] = useState({ key: 'date', direction: 'desc' })

  const transactions = useMemo(() => {
    if (orders.length === 0) return FALLBACK_TRANSACTIONS

    return orders.map((o, i) => ({
      id: o.id,
      customer: o.customer,
      product: o.product,
      amount: o.amount,
      method: PAYMENT_METHODS[i % PAYMENT_METHODS.length],
      status:
        o.status === 'Cancelled'
          ? 'Refunded'
          : o.status === 'Delivered' || o.status === 'Confirmed'
            ? 'Paid'
            : 'Pending',
      date: o.date,
    }))
  }, [orders])

  const totalRevenue = transactions.filter((t) => t.status === 'Paid').reduce((sum, t) => sum + t.amount, 0)

  const pending = transactions.filter((t) => t.status === 'Pending').reduce((sum, t) => sum + t.amount, 0)
  const refunded = transactions.filter((t) => t.status === 'Refunded').reduce((sum, t) => sum + t.amount, 0)

  const avgOrderValue = transactions.length
    ? Math.round(transactions.reduce((sum, t) => sum + t.amount, 0) / transactions.length)
    : 0

  const stats = [
    { label: 'Collected revenue', value: formatKes(totalRevenue), icon: Wallet },
    { label: 'Outstanding payments', value: formatKes(pending), icon: Hourglass },
    { label: 'Average order value', value: formatKes(avgOrderValue), icon: TrendingUp },
    { label: 'Transactions', value: transactions.length, icon: Receipt },
    { label: 'Refunded', value: formatKes(refunded), icon: ArrowDownRight },
  ]

  /* ------------------------------------------------------------
   * Payment method breakdown — computed from transaction amounts
   * ------------------------------------------------------------ */
  const paymentBreakdown = useMemo(() => {
    const totals = {}
    let total = 0

    transactions.forEach((t) => {
      totals[t.method] = (totals[t.method] || 0) + t.amount
      total += t.amount
    })

    return PAYMENT_METHODS.map((method) => ({
      method,
      amount: totals[method] || 0,
      percent: total > 0 ? Math.round(((totals[method] || 0) / total) * 100) : 0,
    }))
  }, [transactions])

  /* ------------------------------------------------------------
   * Transactions table — filtering + sorting
   * ------------------------------------------------------------ */
  const filteredTransactions = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()

    let list = transactions.filter((t) => {
      if (statusFilter !== 'all' && t.status !== statusFilter) return false
      if (methodFilter !== 'all' && t.method !== methodFilter) return false
      if (!normalizedQuery) return true

      return [t.customer, t.product, t.method, t.status, t.date]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .includes(normalizedQuery)
    })

    list = [...list].sort((a, b) => {
      let aVal
      let bVal

      if (sort.key === 'amount') {
        aVal = a.amount
        bVal = b.amount
      } else {
        aVal = String(a[sort.key] || '').toLowerCase()
        bVal = String(b[sort.key] || '').toLowerCase()
      }

      if (aVal < bVal) return sort.direction === 'asc' ? -1 : 1
      if (aVal > bVal) return sort.direction === 'asc' ? 1 : -1
      return 0
    })

    return list
  }, [transactions, query, statusFilter, methodFilter, sort])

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

  const hasActiveFilters = query.trim() || statusFilter !== 'all' || methodFilter !== 'all'

  const clearFilters = () => {
    setQuery('')
    setStatusFilter('all')
    setMethodFilter('all')
  }

  /*
   * Pick 12 dates from the complete weekly dataset.
   *
   * This is what gives the chart the same visual approach as
   * the Untitled UI example:
   *
   *   Jan     Feb     Mar ... Dec
   *
   * while still plotting every weekly point.
   */
  const monthTicks = useMemo(() => selectEvenlySpacedItems(FULL_YEAR_REVENUE, 12).map((item) => item.date), [])

  function FinanceChartTooltip({ active, payload, label }) {
    if (!active || !payload?.length) return null

    const revenue = payload.find((p) => p.dataKey === 'revenue')?.value
    const orders = payload.find((p) => p.dataKey === 'orders')?.value

    return (
      <div
        className="rounded-lg border border-gray-300 px-3 py-2 text-xs shadow-md"
        style={{ backgroundColor: 'var(--color-paper-raised)' }}
      >
        <p className="font-semibold" style={{ color: 'var(--color-text)' }}>
          {formatWeekRange(label)}
        </p>

        <p className="mt-1 flex items-center gap-1.5" style={{ color: 'var(--color-text-soft)' }}>
          <span className="h-2 w-2 rounded-sm" style={{ backgroundColor: 'var(--color-signal)' }} />
          Revenue:
          <span className="font-medium" style={{ color: 'var(--color-text)' }}>
            {formatKes(revenue)}
          </span>
        </p>

        <p className="mt-1 flex items-center gap-1.5" style={{ color: 'var(--color-text-soft)' }}>
          <span className="h-2 w-2 rounded-full" style={{ backgroundColor: '#2F6FED' }} />
          Orders:
          <span className="font-medium" style={{ color: 'var(--color-text)' }}>
            {orders}
          </span>
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h1 className="text-xl font-semibold sm:text-2xl" style={{ color: 'var(--color-text)' }}>Finance</h1>
          <p className="mt-1 text-xs text-gray-500">Monitor cash collected, outstanding payments and transaction activity.</p>
        </div>
      </div>


      {/* Overview stats */}
      <div className="grid grid-cols-2 gap-2 lg:grid-cols-5">
        {stats.map(({ label, value, icon: Icon }) => (
          <StatCard key={label} icon={Icon} iconClassName="text-[color:var(--color-signal)]" value={value} label={label} />
        ))}
      </div>

      {/* Finance detail cards */}
      <div className="grid items-stretch gap-3 lg:grid-cols-3">
        {/* Payments (Paystack) */}
        <section className="flex h-full flex-col rounded-lg border border-gray-200 p-3" style={{ backgroundColor: 'var(--color-paper-raised)' }}>
          <div className="flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-1.5">
              <CreditCard className="h-4 w-4 shrink-0" style={{ color: 'var(--color-signal)' }} />
              <h2 className="truncate text-sm font-semibold" style={{ color: 'var(--color-text)' }}>
                Payments (Paystack)
              </h2>
            </div>

            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-medium text-emerald-700">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              {PAYSTACK_META.mode}
            </span>
          </div>

          {/* This month's processed volume against target */}
          <div className="mt-2 border-b border-gray-100 pb-2.5">
            <div className="flex items-end justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[10px] text-gray-400">Processed this month</p>
                <p className="mt-0.5 truncate text-lg font-semibold leading-tight" style={{ color: 'var(--color-text)' }}>
                  {formatKes(PAYSTACK_META.volumeThisMonth)}
                </p>
              </div>
              <span className="shrink-0 text-[10px] font-semibold text-emerald-600">{PAYSTACK_META.volumeChange}</span>
            </div>

            <p className="mt-1 text-[10px] text-gray-400">
              {PAYSTACK_META.progress}% of {formatKes(PAYSTACK_META.volumeTarget)} monthly target
            </p>
          </div>

          {/* Gateway metrics */}
          <div className="mt-2 grid grid-cols-2 gap-1.5">
            {PAYSTACK_STATS.map(({ icon: Icon, label, value, change, helper }) => (
              <div key={label} className="rounded-md border border-gray-100 px-2 py-1.5" title={helper}>
                <p className="flex items-center gap-1 text-[10px] text-gray-400">
                  <Icon className="h-3 w-3 shrink-0 text-orange-500" />
                  <span className="truncate">{label}</span>
                </p>

                <div className="mt-0.5 flex items-baseline justify-between gap-1">
                  <p className="truncate text-xs font-semibold" style={{ color: 'var(--color-text)' }}>
                    {value}
                  </p>
                  {change ? (
                    <span className="shrink-0 text-[10px] font-semibold text-emerald-600">{change}</span>
                  ) : null}
                </div>
              </div>
            ))}
          </div>

          {/* Next settlement — flexes to absorb any leftover height */}
          <div className="mt-2 flex flex-1 flex-col justify-center rounded-md border border-emerald-100 bg-emerald-50/60 px-2.5 py-2">
            <div className="flex items-center justify-between gap-2">
              <p className="flex items-center gap-1 text-[10px] font-medium text-emerald-700">
                <Landmark className="h-3 w-3" />
                Next payout
              </p>
              <p className="text-[10px] text-emerald-700">{PAYSTACK_META.nextPayout.date}</p>
            </div>

            <p className="mt-0.5 text-sm font-semibold text-emerald-800">
              {formatKes(PAYSTACK_META.nextPayout.amount)}
            </p>

            <p className="mt-0.5 text-[9px] text-emerald-700/80">
              {PAYSTACK_META.nextPayout.method} · {PAYSTACK_META.nextPayout.window}
            </p>
          </div>

          <p className="mt-2 flex items-center justify-between gap-2 text-[9px] text-gray-400">
            <span className="truncate">
              Last payout {formatKes(PAYSTACK_META.lastPayout.amount)} · {PAYSTACK_META.lastPayout.date}
            </span>
            <span className="shrink-0">Synced {PAYSTACK_META.lastSynced}</span>
          </p>
        </section>

        {/* Revenue target */}
        <section className="flex h-full flex-col rounded-lg border border-gray-200 p-3" style={{ backgroundColor: 'var(--color-paper-raised)' }}>
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <Target className="h-3.5 w-3.5" style={{ color: 'var(--color-signal)' }} />
              <h2 className="text-sm font-semibold" style={{ color: 'var(--color-text)' }}>
                Revenue
              </h2>
            </div>

            <span className="text-[10px]" style={{ color: 'var(--color-text-soft)' }}>
              September 2026
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2 border-b border-gray-100 pb-3">
            <div>
              <p className="text-[10px] font-medium" style={{ color: 'var(--color-text-soft)' }}>
                Total revenue
              </p>
              <p className="mt-1 text-xl font-semibold tracking-tight" style={{ color: 'var(--color-text)' }}>
                KSh 48,650
              </p>
              <div className="mt-1 flex items-center gap-1.5">
                <span className="text-[10px] font-semibold" style={{ color: 'var(--color-signal)' }}>
                  +12.8%
                </span>
                <span className="text-[10px]" style={{ color: 'var(--color-text-soft)' }}>
                  vs last month
                </span>
              </div>
            </div>

            <div className="border-t border-gray-200 pt-3 sm:border-l sm:border-t-0 sm:pl-5 sm:pt-0">
              <p className="text-[10px] font-medium" style={{ color: 'var(--color-text-soft)' }}>
                Estimated profit
              </p>
              <p className="mt-1 text-xl font-semibold tracking-tight" style={{ color: 'var(--color-text)' }}>
                KSh 13,450
              </p>
              <div className="mt-1 flex items-center gap-1.5">
                <span className="text-[10px] font-semibold" style={{ color: 'var(--color-signal)' }}>
                  27.6%
                </span>
                <span className="text-[10px]" style={{ color: 'var(--color-text-soft)' }}>
                  profit margin
                </span>
              </div>
            </div>
          </div>

          <div className="mt-3">
            <div className="mb-1.5 flex items-center justify-between gap-3">
              <span className="text-[10px]" style={{ color: 'var(--color-text-soft)' }}>
                Monthly revenue target
              </span>
              <span className="text-[10px] font-semibold" style={{ color: 'var(--color-text)' }}>
                KSh 48,650 / KSh 75,000
              </span>
            </div>

            <p className="mt-1.5 text-[10px]" style={{ color: 'var(--color-text-soft)' }}>
              64.9% complete · KSh 26,350 remaining to reach the monthly target
            </p>
          </div>

          <div className="mt-3 grid grid-cols-3 gap-3 pt-3">
            <div>
              <p className="text-xs font-semibold" style={{ color: 'var(--color-text)' }}>
                KSh 8,420
              </p>
              <p className="mt-0.5 text-[10px]" style={{ color: 'var(--color-text-soft)' }}>
                Today
              </p>
            </div>

            <div>
              <p className="text-xs font-semibold" style={{ color: 'var(--color-text)' }}>
                KSh 19,780
              </p>
              <p className="mt-0.5 text-[10px]" style={{ color: 'var(--color-text-soft)' }}>
                This week
              </p>
            </div>

            <div>
              <p className="text-xs font-semibold" style={{ color: 'var(--color-text)' }}>
                KSh 26,300
              </p>
              <p className="mt-0.5 text-[10px]" style={{ color: 'var(--color-text-soft)' }}>
                Last 7 days
              </p>
            </div>
          </div>

          <div className="mt-3 flex flex-1 flex-col justify-end border-t border-gray-100 pt-2.5">
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <span className="text-[10px] font-medium" style={{ color: 'var(--color-text-soft)' }}>
                Revenue by category
              </span>
              <span className="text-[10px]" style={{ color: 'var(--color-text-soft)' }}>
                Share
              </span>
            </div>

            <div className="space-y-1">
              {REVENUE_BY_CATEGORY.map((item) => (
                <div key={item.label} className="flex items-center justify-between gap-2 text-[10px]">
                  <span className="truncate" style={{ color: 'var(--color-text-soft)' }}>
                    {item.label}
                  </span>
                  <span className="flex shrink-0 items-baseline gap-1.5">
                    <span className="font-semibold" style={{ color: 'var(--color-text)' }}>
                      {formatKes(item.amount)}
                    </span>
                    <span className="w-6 text-right text-[9px]" style={{ color: 'var(--color-text-soft)' }}>
                      {item.share}%
                    </span>
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Payment methods */}
        <section className="flex h-full flex-col rounded-lg border border-gray-200 p-3" style={{ backgroundColor: 'var(--color-paper-raised)' }}>
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <Banknote className="h-3.5 w-3.5" style={{ color: 'var(--color-signal)' }} />
              <h2 className="text-sm font-semibold" style={{ color: 'var(--color-text)' }}>
                Payment methods
              </h2>
            </div>
            <span className="text-[10px]" style={{ color: 'var(--color-text-soft)' }}>
              By share of revenue
            </span>
          </div>

          <div className="grid flex-1 items-center gap-4 sm:grid-cols-[minmax(155px,0.95fr)_minmax(0,1.05fr)]">
            <div className="relative h-48">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={paymentBreakdown}
                    dataKey="amount"
                    nameKey="method"
                    innerRadius="56%"
                    outerRadius="86%"
                    paddingAngle={3}
                    stroke="none"
                    isAnimationActive={false}
                  >
                    {paymentBreakdown.map((entry, index) => (
                      <Cell key={entry.method} fill={PAYMENT_METHOD_COLORS[index % PAYMENT_METHOD_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => formatKes(value)} />
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-[10px] text-gray-400">Total</span>
                <span className="mt-0.5 text-sm font-semibold text-gray-700">
                  {formatKes(paymentBreakdown.reduce((sum, item) => sum + item.amount, 0))}
                </span>
              </div>
            </div>

            <div className="space-y-2.5">
              {paymentBreakdown.map((p, index) => (
                <div key={p.method} className="rounded-md border border-gray-100 px-2.5 py-2">
                  <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="flex min-w-0 items-center gap-1.5 font-medium text-gray-700">
                    <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: PAYMENT_METHOD_COLORS[index % PAYMENT_METHOD_COLORS.length] }} />
                    <span className="truncate">{p.method}</span>
                  </span>
                    <span className="shrink-0 text-[10px] font-semibold text-gray-500">{p.percent}%</span>
                  </div>
                  <p className="mt-1 text-[10px] text-gray-500">{formatKes(p.amount)} of tracked revenue</p>
                </div>
              ))}
            </div>
          </div>
          <p className="mt-3 border-t border-gray-100 pt-2 text-[10px] text-gray-400">
            Method assigned per transaction · amounts reflect the current transaction ledger.
          </p>
        </section>
      </div>

      {/* Revenue & orders — full year (unchanged) */}
      <div
        className="rounded-lg border border-gray-200 p-3.5 sm:p-4"
        style={{ backgroundColor: 'var(--color-paper-raised)' }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-semibold sm:text-lg" style={{ color: 'var(--color-text)' }}>
            Revenue &amp; orders — full year
          </h2>

          <div className="flex items-center gap-4 text-xs" style={{ color: 'var(--color-text-soft)' }}>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-sm" style={{ backgroundColor: 'var(--color-signal)' }} />
              Revenue
            </span>

            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: '#2F6FED' }} />
              Orders
            </span>
          </div>
        </div>

        <div className="mt-2 h-60">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={FULL_YEAR_REVENUE} margin={{ top: 10, right: 10, left: 0, bottom: 18 }}>
              <CartesianGrid vertical={false} stroke="var(--color-line-soft)" />

              <XAxis
                dataKey="date"
                tickLine={false}
                tickMargin={12}
                interval="preserveStartEnd"
                ticks={monthTicks}
                tickFormatter={formatMonth}
                tick={{ fontSize: 12, fill: 'var(--color-text-soft)' }}
              />

              <YAxis
                yAxisId="revenue"
                tickLine={false}
                interval="preserveStartEnd"
                tick={{ fontSize: 11, fill: 'var(--color-text-soft)' }}
                tickFormatter={(value) => `${value / 1000}k`}
              />

              <YAxis
                yAxisId="orders"
                orientation="right"
                tickLine={false}
                interval="preserveStartEnd"
                tick={{ fontSize: 11, fill: 'var(--color-text-soft)' }}
              />

              <Tooltip content={<FinanceChartTooltip />} cursor={{ fill: 'var(--color-line-soft)', opacity: 0.4 }} />

              <Bar
                yAxisId="revenue"
                dataKey="revenue"
                name="Revenue"
                fill="var(--color-signal)"
                radius={[4, 4, 0, 0]}
                maxBarSize={8}
                isAnimationActive={false}
              />

              <Line
                yAxisId="orders"
                dataKey="orders"
                name="Orders"
                type="monotone"
                stroke="#2F6FED"
                strokeWidth={2}
                strokeDasharray="0.1 8"
                strokeLinecap="round"
                dot={false}
                activeDot={false}
                isAnimationActive={false}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Transactions */}
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-semibold sm:text-lg" style={{ color: 'var(--color-text)' }}>
            Transactions
          </h2>
        </div>

        {/* Filters */}
        <div className="mt-2 flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="relative flex-1 sm:max-w-xs">
            <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gray-400" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search transactions..."
              className="h-9 w-full rounded-md border border-gray-200 bg-transparent pl-8 pr-3 text-xs outline-none transition-colors focus:border-orange-500"
              style={{ color: 'var(--color-text)' }}
            />
          </div>

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            className="h-9 rounded-md border border-gray-200 bg-transparent px-2.5 text-xs outline-none focus:border-orange-500"
            style={{ color: 'var(--color-text)' }}
          >
            {TRANSACTION_STATUS_FILTERS.map((s) => (
              <option key={s} value={s}>
                {s === 'all' ? 'All statuses' : s}
              </option>
            ))}
          </select>

          <select
            value={methodFilter}
            onChange={(event) => setMethodFilter(event.target.value)}
            className="h-9 rounded-md border border-gray-200 bg-transparent px-2.5 text-xs outline-none focus:border-orange-500"
            style={{ color: 'var(--color-text)' }}
          >
            {TRANSACTION_METHOD_FILTERS.map((m) => (
              <option key={m} value={m}>
                {m === 'all' ? 'All methods' : m}
              </option>
            ))}
          </select>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="text-xs font-medium text-orange-600 hover:underline"
            >
              Clear filters
            </button>
          )}

          <span className="ml-auto text-[11px] text-gray-400">
            {filteredTransactions.length} of {transactions.length} transactions
          </span>
        </div>

        {/* Table */}
        <div className="mt-3 overflow-x-auto rounded-lg border border-gray-200">
          <table className="w-full min-w-160 text-left text-xs">
            <thead>
              <tr className="border-b border-gray-200" style={{ backgroundColor: 'var(--color-gray-100)' }}>
                <SortHeader label="Customer" sortKey="customer" />
                <SortHeader label="Product" sortKey="product" />
                <SortHeader label="Amount" sortKey="amount" align="right" />
                <th className="px-3 py-2.5 font-semibold text-gray-500">Method</th>
                <SortHeader label="Date" sortKey="date" />
                <th className="px-3 py-2.5 font-semibold text-gray-500">Status</th>
              </tr>
            </thead>

            <tbody>
              {filteredTransactions.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-3 py-10 text-center">
                    <ReceiptText className="mx-auto mb-2 h-6 w-6 text-gray-300" />
                    <p className="text-xs font-medium text-gray-600">No transactions found</p>
                    <p className="mt-0.5 text-[11px] text-gray-400">Try adjusting your search or filters</p>
                  </td>
                </tr>
              ) : (
                filteredTransactions.map((t) => {
                  const style = TRANSACTION_STATUS_STYLES[t.status] || { bg: '#F3F4F6', color: '#374151' }

                  return (
                    <tr key={t.id} className="border-b border-gray-100 last:border-0 hover:bg-gray-50/60">
                      <td className="px-3 py-2 font-medium" style={{ color: 'var(--color-text)' }}>
                        {t.customer}
                      </td>
                      <td className="px-3 py-2 text-gray-600">{t.product}</td>
                      <td className="px-3 py-2 text-right font-medium" style={{ color: 'var(--color-text)' }}>
                        {formatKes(t.amount)}
                      </td>
                      <td className="px-3 py-2 text-gray-500">{t.method}</td>
                      <td className="px-3 py-2 text-gray-500">{t.date}</td>
                      <td className="px-3 py-2">
                        <span
                          className="rounded-full px-2 py-0.5 text-[10px] font-medium"
                          style={{ backgroundColor: style.bg, color: style.color }}
                        >
                          {t.status}
                        </span>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}