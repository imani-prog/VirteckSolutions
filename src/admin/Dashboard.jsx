import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Package,
  Tags,
  ClipboardList,
  Percent,
  Wallet,
  MessageCircle,
  TrendingUp,
  TrendingDown,
  ImageOff,
  ListChecks,
  Plus,
  Star,
  ChevronLeft,
ChevronRight,
  ArrowRight,
  CreditCard, 
  BadgeDollarSign,
  XCircle, 
  Landmark,
  Store,
  ChevronDown,
  HandCoins,
  Boxes,
  ChartPie,
  Eye,
  ArrowUpNarrowWide,
  ChartSpline,
  ShoppingCartPlus,
  AlertCircle,
  WalletCards,
  Zap,
  Clock,
  Target,
  TrendingDown as TrendDown,
  BarChart3,
  Layers,
  Activity,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Users,
  CalendarDays,
  Command,
  Search,
  X,
  ArrowUp,
  ArrowDown,
} from 'lucide-react'
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  CartesianGrid,
  Pie,
  Bar,
  BarChart,
  Label,
  LabelList,
  Cell,
  RadialBarChart,
  RadialBar,
  Legend,
} from 'recharts'


import { getProducts, getCategories, getOrders } from './adminStore'
import { formatKes } from '../config'
import { useAccent } from '../accentTheme'

const ORDER_STATUS_FALLBACK = [
  { status: 'Pending', count: 4 },
  { status: 'Confirmed', count: 9 },
  { status: 'Delivered', count: 21 },
  { status: 'Cancelled', count: 2 },
]

const paystackStats = {
  transactionCount: 142,
  successRate: 96.5,
  failedCount: 5,
  pendingSettlement: 84200,
}

const estimateUnitsSold = (price) => Math.max(3, Math.round(180000 / price))

const ORDER_DATE_FORMAT = new Intl.DateTimeFormat('en-KE', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
})

function toDate(value) {
  if (!value) return null
  const date = new Date(`${String(value).slice(0, 10)}T00:00:00`)
  return Number.isNaN(date.getTime()) ? null : date
}

function toDateInputValue(date) {
  return date.toISOString().slice(0, 10)
}

function getOrderDate(order) {
  return toDate(order.date || order.createdAt || order.updatedAt)
}

function isRevenueOrder(order) {
  return !['cancelled', 'refunded', 'failed'].includes(String(order.status || '').toLowerCase())
}

function percentChange(current, previous) {
  if (previous === 0) return current > 0 ? 100 : 0
  return Math.round(((current - previous) / previous) * 100)
}

function CommandPalette({ open, onClose, onNavigate }) {
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)
  const inputRef = useRef(null)

  const actions = useMemo(() => [
    { id: 'product', label: 'Add product', description: 'Create a new product listing', path: '/admin/products/new', icon: Plus, keywords: 'product listing catalog' },
    { id: 'category', label: 'Add category', description: 'Organize products with a new category', path: '/admin/categories', icon: Tags, keywords: 'category collection' },
    { id: 'promotion', label: 'Create promotion', description: 'Set up a discount or campaign', path: '/admin/marketing', icon: Percent, keywords: 'discount sale campaign marketing' },
    { id: 'order', label: 'View orders', description: 'Review and process customer orders', path: '/admin/orders', icon: ClipboardList, keywords: 'order fulfillment sales' },
    { id: 'inventory', label: 'Manage inventory', description: 'Check stock levels and movements', path: '/admin/inventory', icon: Boxes, keywords: 'stock warehouse inventory' },
    { id: 'customer', label: 'View customers', description: 'Open customer profiles and segments', path: '/admin/customers', icon: Users, keywords: 'customer crm buyers' },
    { id: 'store', label: 'Open storefront', description: 'Preview the customer-facing store', path: '/', icon: Store, keywords: 'shop preview storefront' },
  ], [])

  const filteredActions = useMemo(() => {
    const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean)
    if (terms.length === 0) return actions
    return actions.filter((action) => terms.every((term) =>
      `${action.label} ${action.description} ${action.keywords}`.toLowerCase().includes(term)
    ))
  }, [actions, query])

  useEffect(() => {
    if (!open) return
    setQuery('')
    setActiveIndex(0)
    const timer = window.setTimeout(() => inputRef.current?.focus(), 0)
    return () => window.clearTimeout(timer)
  }, [open])

  useEffect(() => {
    setActiveIndex(0)
  }, [query])

  if (!open) return null

  const selectAction = (action) => {
    onClose()
    onNavigate(action.path)
  }

  const handleKeyDown = (event) => {
    if (event.key === 'Escape') {
      event.preventDefault()
      onClose()
    } else if (event.key === 'ArrowDown') {
      event.preventDefault()
      setActiveIndex((index) => Math.min(index + 1, Math.max(filteredActions.length - 1, 0)))
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setActiveIndex((index) => Math.max(index - 1, 0))
    } else if (event.key === 'Enter' && filteredActions[activeIndex]) {
      event.preventDefault()
      selectAction(filteredActions[activeIndex])
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/35 px-4 pt-[12vh]">
      <button type="button" aria-label="Close command palette" onClick={onClose} className="absolute inset-0" />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="command-palette-title"
        className="relative w-full max-w-xl overflow-hidden rounded-xl border border-gray-200 shadow-2xl"
        style={{ backgroundColor: 'var(--color-paper-raised)' }}
      >
        <div className="flex items-center gap-2 border-b border-gray-200 px-3">
          <Search className="h-4 w-4 shrink-0 text-gray-400" />
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Search actions..."
            aria-label="Search admin actions"
            className="h-12 min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-gray-400"
            style={{ color: 'var(--color-text)' }}
          />
          <kbd className="hidden rounded border border-gray-200 px-1.5 py-0.5 text-[10px] text-gray-400 sm:block">Esc</kbd>
          <button type="button" onClick={onClose} aria-label="Close command palette" className="p-1 text-gray-400 hover:text-gray-700">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-80 overflow-y-auto p-2">
          <p id="command-palette-title" className="px-2 pb-1.5 text-[10px] font-semibold uppercase tracking-wider text-gray-400">
            Admin actions
          </p>
          {filteredActions.length > 0 ? filteredActions.map((action, index) => {
            const Icon = action.icon
            const isActive = index === activeIndex
            return (
              <button
                key={action.id}
                type="button"
                onMouseEnter={() => setActiveIndex(index)}
                onClick={() => selectAction(action)}
                className={`flex w-full items-center gap-3 rounded-lg px-2.5 py-2.5 text-left ${isActive ? 'accent-soft-bg' : 'hover:bg-gray-50'}`}
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-gray-100">
                  <Icon className="h-4 w-4 text-gray-500" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-xs font-semibold" style={{ color: 'var(--color-text)' }}>{action.label}</span>
                  <span className="mt-0.5 block truncate text-[11px] text-gray-400">{action.description}</span>
                </span>
                {isActive && <kbd className="hidden text-[10px] text-gray-400 sm:block">Enter</kbd>}
              </button>
            )
          }) : (
            <p className="px-2 py-8 text-center text-xs text-gray-400">No actions match &quot;{query}&quot;.</p>
          )}
        </div>

        <div className="flex items-center gap-3 border-t border-gray-200 px-3 py-2 text-[10px] text-gray-400">
          <span className="flex items-center gap-1"><ArrowUp className="h-3 w-3" /><ArrowDown className="h-3 w-3" /> Navigate</span>
          <span>Enter Select</span>
          <span>Esc Close</span>
        </div>
      </div>
    </div>
  )
}

function QuickAddMenu({ onNavigate }) {
  const [open, setOpen] = useState(false)
  const menuRef = useRef(null)
  const options = [
    { label: 'Product', path: '/admin/products/new', icon: Package },
    { label: 'Category', path: '/admin/categories', icon: Tags },
    { label: 'Promotion', path: '/admin/marketing', icon: Percent },
    { label: 'Order', path: '/admin/orders', icon: ClipboardList },
  ]

  useEffect(() => {
    if (!open) return
    const handleClickOutside = (event) => {
      if (!menuRef.current?.contains(event.target)) setOpen(false)
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [open])

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        className="flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-medium text-white"
        style={{ backgroundColor: 'var(--color-signal)' }}
      >
        <Plus className="h-3 w-3" />
        Quick Add
        <ChevronDown className={`h-3 w-3 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="absolute right-0 top-full z-30 mt-1.5 w-44 overflow-hidden rounded-lg border border-gray-200 p-1 shadow-xl" style={{ backgroundColor: 'var(--color-paper-raised)' }}>
          {options.map(({ label, path, icon: Icon }) => (
            <button
              key={label}
              type="button"
              onClick={() => { setOpen(false); onNavigate(path) }}
              className="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-left text-xs hover:bg-gray-50"
              style={{ color: 'var(--color-text)' }}
            >
              <Icon className="h-3.5 w-3.5 text-gray-500" />
              Add {label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

function DashboardMiniCard({
  label,
  value,
  detail,
  icon: Icon,
  trend,
  trendValue,
}) {

return (
    <div className="flex items-center gap-2 rounded-md border border-gray-200 px-2.5 py-2 transition-colors hover:border-gray-300">
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md">
        <Icon className="h-4.5 w-4.5 accent-text" />
      </span>

      <div className="min-w-0 flex-1">
        <p className="truncate text-[10px] font-medium uppercase tracking-wide text-gray-900">
          {label}
        </p>

        <div className="flex items-baseline gap-1.5">
          <p className="truncate text-sm font-bold">
            {value}
          </p>

          {trend && (
            <span
              className={`flex items-center gap-0.5 text-[10px] font-medium ${
                trend === 'up'
                  ? 'text-green-600'
                  : trend === 'down'
                    ? 'text-red-600'
                    : 'text-gray-500'
              }`}
            >
              {trend === 'up' && (
                <TrendingUp className="h-2.5 w-2.5" />
              )}

              {trend === 'down' && (
                <TrendingDown className="h-2.5 w-2.5" />
              )}

              {trendValue}
            </span>
          )}
        </div>

        <p
          className="truncate text-[10px] text-gray-700"
          
        >
          {detail}
        </p>
      </div>
    </div>
  )
}


export default function Dashboard() {
  const navigate = useNavigate()
  const { accent } = useAccent()
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false)
  const [products] = useState(getProducts())
  const [categories] = useState(getCategories())
  const [orders] = useState(getOrders())
  const [period, setPeriod] = useState('30d')
  const latestOrderDate = useMemo(() => {
    const dates = orders.map(getOrderDate).filter(Boolean)
    return dates.sort((a, b) => b - a)[0] || new Date()
  }, [orders])
  const [customRange, setCustomRange] = useState({
    start: toDateInputValue(new Date(latestOrderDate.getTime() - 29 * 86400000)),
    end: toDateInputValue(latestOrderDate),
  })
  const statusColors = useMemo(() => ({
    Pending: accent.chart[0],
    Confirmed: accent.chart[1],
    Delivered: accent.chart[2],
    Cancelled: accent.chart[3],
  }), [accent])

  const deals = products.filter((p) => p.badge === 'Deal').length
  const inventoryValue = products.reduce((sum, p) => sum + p.price, 0)
  const missingImages = products.filter((p) => !p.image)
  const missingFullSpecs = products.filter((p) => !p.fullSpecs)
  const lowStockProducts = products.filter((p) => p.availability === 'low-stock')
  const outOfStockProducts = products.filter((p) => p.availability === 'out-of-stock')
  const selectedBounds = useMemo(() => {
    if (period === 'all') {
      const dates = orders.map(getOrderDate).filter(Boolean)
      return {
        start: dates.sort((a, b) => a - b)[0] || latestOrderDate,
        end: latestOrderDate,
      }
    }

    if (period === 'custom') {
      return {
        start: toDate(customRange.start) || latestOrderDate,
        end: toDate(customRange.end) || latestOrderDate,
      }
    }

    const days = Number(period.replace('d', '')) || 30
    return {
      start: new Date(latestOrderDate.getTime() - (days - 1) * 86400000),
      end: latestOrderDate,
    }
  }, [customRange.end, customRange.start, latestOrderDate, orders, period])

  const filteredOrders = useMemo(() => {
    const start = Math.min(selectedBounds.start.getTime(), selectedBounds.end.getTime())
    const end = Math.max(selectedBounds.start.getTime(), selectedBounds.end.getTime()) + 86400000 - 1
    return orders.filter((order) => {
      const date = getOrderDate(order)
      return date && date.getTime() >= start && date.getTime() <= end
    })
  }, [orders, selectedBounds])

  const previousBounds = useMemo(() => {
    if (period === 'all') return null
    const start = Math.min(selectedBounds.start.getTime(), selectedBounds.end.getTime())
    const end = Math.max(selectedBounds.start.getTime(), selectedBounds.end.getTime())
    const duration = end - start + 86400000
    return { start: new Date(start - duration), end: new Date(start - 86400000) }
  }, [period, selectedBounds])

  const previousOrders = useMemo(() => {
    if (!previousBounds) return []
    return orders.filter((order) => {
      const date = getOrderDate(order)
      return date && date >= previousBounds.start && date <= previousBounds.end
    })
  }, [orders, previousBounds])

  const revenue = useMemo(() => filteredOrders
    .filter(isRevenueOrder)
    .reduce((sum, order) => sum + (Number(order.amount) || 0), 0), [filteredOrders])
  const previousRevenue = useMemo(() => previousOrders
    .filter(isRevenueOrder)
    .reduce((sum, order) => sum + (Number(order.amount) || 0), 0), [previousOrders])
  const revenueOrderCount = filteredOrders.filter(isRevenueOrder).length
  const averageOrderValue = revenueOrderCount ? Math.round(revenue / revenueOrderCount) : 0
  const orderCountChange = percentChange(filteredOrders.length, previousOrders.length)
  const revenueChange = percentChange(revenue, previousRevenue)
  const periodLabel = period === 'all'
    ? 'All time'
    : `${ORDER_DATE_FORMAT.format(selectedBounds.start)} - ${ORDER_DATE_FORMAT.format(selectedBounds.end)}`
  const chartData = useMemo(() => {
    const start = Math.min(selectedBounds.start.getTime(), selectedBounds.end.getTime())
    const end = Math.max(selectedBounds.start.getTime(), selectedBounds.end.getTime())
    const days = Math.max(1, Math.round((end - start) / 86400000) + 1)
    const bucketCount = Math.min(days, 7)
    const bucketSize = Math.ceil(days / bucketCount)
    return Array.from({ length: bucketCount }, (_, index) => {
      const bucketStart = new Date(start + index * bucketSize * 86400000)
      const bucketEnd = new Date(Math.min(end, start + ((index + 1) * bucketSize - 1) * 86400000))
      const bucketOrders = filteredOrders.filter((order) => {
        const date = getOrderDate(order)
        return date && date >= bucketStart && date <= bucketEnd
      })
      return {
        day: bucketCount <= 7 ? ORDER_DATE_FORMAT.format(bucketStart).replace(/, 2026$/, '') : `Period ${index + 1}`,
        revenue: bucketOrders.filter(isRevenueOrder).reduce((sum, order) => sum + (Number(order.amount) || 0), 0),
      }
    })
  }, [filteredOrders, selectedBounds])
  const averagePrice = products.length ? Math.round(inventoryValue / products.length) : 0
  const catalogCompletion = products.length
    ? Math.round(((products.length - missingImages.length + products.length - missingFullSpecs.length) / (products.length * 2)) * 100)
    : 0
  const topCategory = categories
    .map((category) => ({ ...category, count: products.filter((product) => product.category === category.id).length }))
    .sort((a, b) => b.count - a.count)[0]

  const statusData = useMemo(() => {
    if (filteredOrders.length === 0) return ORDER_STATUS_FALLBACK.map((item) => ({ ...item, count: 0 }))
    const counts = {}
    filteredOrders.forEach((o) => { counts[o.status] = (counts[o.status] || 0) + 1 })
    return Object.entries(counts).map(([status, count]) => ({ status, count }))
  }, [filteredOrders])

  const topProducts = useMemo(() => {
    return [...products]
      .map((p) => ({ ...p, unitsSold: estimateUnitsSold(p.price) }))
      .sort((a, b) => b.unitsSold - a.unitsSold)
      .slice(0, 5)
  }, [products])

  const categoryBreakdown = useMemo(() => {
    return categories.map((c) => ({
      ...c,
      count: products.filter((p) => p.category === c.id).length,
    }))
  }, [categories, products])

  const priceDistribution = useMemo(() => {
    const ranges = [
      { range: '0-5K', min: 0, max: 5000 },
      { range: '5-15K', min: 5000, max: 15000 },
      { range: '15-30K', min: 15000, max: 30000 },
      { range: '30K+', min: 30000, max: Infinity },
    ]
    return ranges.map((r) => ({
      range: r.range,
      count: products.filter((p) => p.price >= r.min && p.price < r.max).length,
    }))
  }, [products])


  const recentActivity = useMemo(() => {
    const activities = []
    if (products.length > 0) {
      activities.push({
        type: 'product',
        message: `${products[0].name} added to catalog`,
        time: '2 hours ago',
        icon: Package,
      })
    }
    if (orders.length > 0) {
      activities.push({
        type: 'order',
        message: `New order from ${orders[0].customer}`,
        time: '5 hours ago',
        icon: ClipboardList,
      })
    }
    activities.push(
      {
        type: 'category',
        message: 'Catalog updated successfully',
        time: '1 day ago',
        icon: Tags,
      },
      {
        type: 'deal',
        message: `${deals} active deals running`,
        time: '2 days ago',
        icon: Percent,
      }
    )
    return activities.slice(0, 4)
  }, [products, orders, deals])

  const stats = [
    { label: 'Total Products', value: products.length, icon: Package, delta: '+3', trend: 'up' },
    { label: 'Categories', value: categories.length, icon: Tags, delta: 'stable', trend: 'neutral' },
    { label: 'Active Deals', value: deals, icon: Percent, delta: '+2', trend: 'up' },
    { label: 'Orders', value: filteredOrders.length, icon: ShoppingCartPlus, delta: period === 'all' ? 'all time' : `${orderCountChange >= 0 ? '+' : ''}${orderCountChange}%`, trend: orderCountChange >= 0 ? 'up' : 'down' },
    { label: 'Catalog Value', value: formatKes(inventoryValue), icon: Wallet, delta: '+12%', trend: 'up' },
    { label: 'Revenue', value: formatKes(revenue), icon: HandCoins, delta: period === 'all' ? 'all time' : `${revenueChange >= 0 ? '+' : ''}${revenueChange}%`, trend: revenueChange >= 0 ? 'up' : 'down' },
    { label: 'Average Order', value: formatKes(averageOrderValue), icon: WalletCards, delta: 'per order', trend: 'neutral' },
    { label: 'Catalog Health', value: `${catalogCompletion}%`, icon: Boxes, delta: catalogCompletion >= 80 ? 'good' : 'needs work', trend: catalogCompletion >= 80 ? 'up' : 'down' },
  ]

  const topProductsScrollRef = useRef(null)

  useEffect(() => {
    const handleShortcut = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.shiftKey && event.key.toLowerCase() === 'p') {
        event.preventDefault()
        setCommandPaletteOpen(true)
      }
    }
    document.addEventListener('keydown', handleShortcut)
    return () => document.removeEventListener('keydown', handleShortcut)
  }, [])

  return (
    <div className="space-y-3">
      {/* Header + quick actions */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-lg font-bold sm:text-xl" >
            Dashboard
          </h1>
          <p className="mt-0.5 text-[11px] text-gray-500">{periodLabel}</p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          <div className="flex items-center gap-1.5 rounded-md border border-gray-300 px-2 py-1.5">
            <CalendarDays className="h-3.5 w-3.5 text-gray-500" />
            <select
              value={period}
              onChange={(event) => setPeriod(event.target.value)}
              aria-label="Dashboard date range"
              className="bg-transparent text-xs font-medium outline-none"
              style={{ color: 'var(--color-text)' }}
            >
              <option value="7d">Last 7 days</option>
              <option value="30d">Last 30 days</option>
              <option value="90d">Last 90 days</option>
              <option value="all">All time</option>
              <option value="custom">Custom range</option>
            </select>
          </div>
          {period === 'custom' && (
            <div className="flex items-center gap-1 rounded-md border border-gray-300 px-1.5 py-1">
              <input
                type="date"
                value={customRange.start}
                onChange={(event) => setCustomRange((range) => ({ ...range, start: event.target.value }))}
                aria-label="Start date"
                className="w-[105px] bg-transparent text-[10px] outline-none"
              />
              <span className="text-gray-400">-</span>
              <input
                type="date"
                value={customRange.end}
                onChange={(event) => setCustomRange((range) => ({ ...range, end: event.target.value }))}
                aria-label="End date"
                className="w-[105px] bg-transparent text-[10px] outline-none"
              />
            </div>
          )}
          <QuickAddMenu onNavigate={navigate} />
          <button
            type="button"
            onClick={() => setCommandPaletteOpen(true)}
            className="hidden items-center gap-1 rounded-md border border-gray-300 px-2.5 py-1.5 text-xs font-medium hover:bg-gray-50 sm:flex"
            style={{ color: 'var(--color-text)' }}
          >
            <Command className="h-3 w-3" />
            <span>Command palette</span>
            <kbd className="ml-1 rounded border border-gray-200 px-1 py-0.5 text-[9px] text-gray-400">Ctrl Shift P</kbd>
          </button>
          <Link
            to="/admin/orders"
            className="flex items-center gap-1 rounded-md border border-gray-300 px-2.5 py-1.5 text-xs font-medium accent-hover-bg hover:text-white hover:cursor-pointer hover:font-bold"
            
          >
            <ClipboardList className="h-3 w-3" />
            Orders
          </Link>
          <Link
            to="/admin/categories"
            className="flex items-center gap-1 rounded-md border border-gray-300 px-2.5 py-1.5 text-xs font-medium hover:cursor-pointer accent-hover-bg hover:text-white hover:font-bold"
           
          >
            <Tags className="h-3 w-3" />
            Categories
          </Link>
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 rounded-md border border-gray-300 px-2.5 py-1.5 text-xs font-medium hover:cursor-pointer accent-hover-bg hover:text-white hover:font-bold"
           
          >
            <Store className="h-3 w-3" />
            Store
          </a>
        </div>

        <CommandPalette
          open={commandPaletteOpen}
          onClose={() => setCommandPaletteOpen(false)}
          onNavigate={navigate}
        />
      </div>

      {/* KPI cards - more compact */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-8">
        {stats.map(({ label, value, icon: Icon, delta, trend }) => (
          <div key={label} className="rounded-lg  border border-gray-200 px-2.5 py-2 transition-colors hover:border-gray-300 hover:cursor-pointer" >
            <div className="flex items-center justify-between gap-1.5">
              <Icon className="h-4.5 w-4.5" style={{ color: 'var(--color-signal)' }} />
              {trend === 'up' && <TrendingUp className="h-3.5 w-3.5 text-green-600" />}
              {trend === 'down' && <TrendingDown className="h-3.5 w-3.5 text-red-600" />}
            </div>

            <div className="">
            <p className="truncate text-xs font-semibold text-gray-700">{label}</p>
            <p className="mt-1 truncate text-sm font-bold sm:text-base">{value}</p>

            {delta && (
              <p className={`mt-0.5 truncate text-[10px] font-medium ${trend === 'up' ? 'text-green-600' : trend === 'down' ? 'text-red-600' : ''}`} style={trend === 'neutral' ? { color: 'var(--color-signal)' } : undefined}>
                {delta}
              </p>
            )}
            </div>
          </div>
        ))}
      </div>

      {/* Revenue trend + order status */}
      <div className="grid gap-2 lg:grid-cols-2 py-1">
          <div className="rounded-lg border border-gray-200 p-3" >
            <div className="mb-2 flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <ChartSpline className="h-4.5 w-4.5 accent-text" />
                <h2 className="text-sm font-semibold">Revenue</h2>
              </div>
              <span className="text-xs text-gray-700" >{filteredOrders.length} orders</span>
            </div>
            <div className="h-58">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--color-signal)" stopOpacity={0.35} />
                      <stop offset="100%" stopColor="var(--color-signal)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid vertical={false} strokeDasharray="3 3" />
                  <XAxis
                    dataKey="day"
                    tick={{ fontSize: 12, fill: '#1F2937',fontWeight: 600 }}

                  />
                  <YAxis
                    tick={{ fontSize: 11, fill: '#1F2937',fontWeight: 600 }}

                    tickFormatter={(v) => `${v / 1000}k`}
                  />
                  <Tooltip formatter={(v) => formatKes(v)} contentStyle={{ fontSize: '11px', padding: '6px' }} />
                  <Area type="monotone" dataKey="revenue" stroke="var(--color-signal)" strokeWidth={1} fill="url(#revenueFill)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

        <div className="grid gap-2 lg:grid-cols-2">
              <div className="rounded-lg border border-gray-200 p-3">
                <div className="flex items-center gap-1.5">
                  <ChartPie className="h-4.5 w-4.5" style={{ color: accent.signal }} />
                  <h2 className="text-sm font-semibold" >Order Status</h2>
                </div>
                <div className="h-58">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={statusData} dataKey="count" nameKey="status" innerRadius={55} outerRadius={100} paddingAngle={2}>
                        {statusData.map((entry) => (
                          <Cell key={entry.status} fill={statusColors[entry.status] || '#CBD5E1'} />
                        ))}

                        <Label
                          position="center"
                          content={() => {
                            const total = statusData.reduce((sum, item) => sum + item.count, 0)

                            return (
                              <text
                                x="50%"
                                y="50%"
                                textAnchor="middle"
                                dominantBaseline="middle"
                                fill="#1F2937"
                              >
                                <tspan
                                  x="50%"
                                  dy="-3"
                                  fontSize="27"
                                  fontWeight="700"
                                >
                                  {total}
                                </tspan>
                                <tspan
                                  x="50%"
                                  dy="13"
                                  fontSize="11"
                                  fontWeight="700"
                                >
                                  Orders
                                </tspan>
                              </text>
                            )
                          }}
                        />
                      </Pie>
                      <Tooltip contentStyle={{ fontSize: '11px', padding: '6px' }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="ml-10 pl-7.5 items-center justify-content text-center grid grid-cols-2 gap-1">
                  {statusData.map((s) => (
                    <div key={s.status} className="flex items-center gap-1 text-[10px]">
                      <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: statusColors[s.status] || '#CBD5E1' }} />
                      <span className="font-medium text-gray-700">{s.status} --</span>
                      <span className="font-bold">{s.count}</span>
                    </div>
                  ))}
                </div>
              </div>

          <div className="border border-gray-200 p-3 rounded-lg">
            <div className="mb-2 flex items-center gap-1.5">
              <CreditCard className="h-4.5 w-4.5" style={{ color: 'var(--color-signal)' }} />
              <h3 className="text-sm font-semibold">Payments (Paystack)</h3>
            </div>
            <div className="space-y-1.5">
              <DashboardMiniCard
                label="Transactions"
                value={paystackStats.transactionCount}
                detail="processed this month"
                icon={BadgeDollarSign}
                trend="up"
                trendValue="+12"
              />
              <DashboardMiniCard
                label="Success Rate"
                value={`${paystackStats.successRate}%`}
                detail="of attempted payments"
                icon={CheckCircle2}
                trend="up"
                trendValue="+1.2%"
              />
              <DashboardMiniCard
                label="Failed Payments"
                value={paystackStats.failedCount}
                detail="declined or expired"
                icon={XCircle}
                trend="down"
                trendValue="-2"
              />
              <DashboardMiniCard
                label="Pending Settlement"
                value={formatKes(paystackStats.pendingSettlement)}
                detail="awaiting payout"
                icon={Landmark}
              />
            </div>
          </div>

        </div>
      </div>

    
{/* Top products + category breakdown */}
<div className="grid gap-2 lg:grid-cols-2">
      {/* Top Selling Products */}
<div
  className="min-w-0 border border-gray-200 p-2.5 sm:p-3 rounded-lg scrollbar-none"
>
  <div className="mb-2.5 flex items-center justify-between gap-2 sm:mb-3">
    <div className="flex min-w-0 items-center gap-1.5">
      <Star
        className="h-4 w-4 shrink-0 sm:h-4.5 sm:w-4.5"
        style={{ color: 'var(--color-signal)' }}
      />

      <h2
        className="truncate text-xs font-semibold sm:text-sm"
        style={{ color: 'var(--color-text)' }}
      >
        Top Selling Products
      </h2>
    </div>

    {/* Navigation + View all */}
    <div className="flex shrink-0 items-center gap-1.5">
      {/* Left button */}
      <button
        type="button"
        onClick={() => {
          topProductsScrollRef.current?.scrollBy({
            left: -180,
            behavior: 'smooth',
          })
        }}
        aria-label="Scroll products left"
        className="flex h-6 w-6 items-center justify-center transition-colors font-semibold cursor-pointer accent-hover-text sm:h-7 sm:w-7"
      >
        <ChevronLeft className="h-4.5 w-4.5" />
      </button>

      {/* Right button */}
      <button
        type="button"
        onClick={() => {
          topProductsScrollRef.current?.scrollBy({
            left: 180,
            behavior: 'smooth',
          })
        }}
        aria-label="Scroll products right"
        className="flex h-6 w-6 items-center justify-center font-semibold transition-colors cursor-pointer accent-hover-text sm:h-7 sm:w-7"
      >
        <ChevronRight className="h-4.5 w-4.5 " />
      </button>

      {/* View all */}
      <Link
        to="/admin/products"
        className="ml-0.5 flex items-center gap-0.5 text-[11px] font-medium accent-hover-text hover:underline sm:text-sm"
      >
        View all
        <ArrowRight className="h-2.5 w-2.5" />
      </Link>
    </div>
  </div>

  {/* Horizontal product cards */}
  <div
    ref={topProductsScrollRef}
    className="-mx-0.5 overflow-x-auto px-0.5 pb-1 scrollbar-hide"
  >
    <div className="flex min-w-max gap-2 p-4 sm:gap-2.5">
      {topProducts.slice(0, 5).map((p, i) => (
        <div
          key={p.id}
          className="group w-28 shrink-0 overflow-hidden rounded-lg border border-gray-200 bg-gray-50 transition-colors hover:border-gray-300 xs:w-[120px] sm:w-36.25 md:w-40"
        >
          {/* Product image */}
          <div className="relative flex h-19.5 items-center justify-center bg-gray-100 p-1.5 sm:h-22.5 sm:p-2 md:h-25">
            {p.image ? (
              <img
                src={p.image}
                alt={p.name}
                className="h-full w-full object-contain transition-transform duration-200 group-hover:scale-105"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center">
                <ImageOff className="h-6 w-6 text-gray-300 sm:h-7 sm:w-7" />
              </div>
            )}

            {/* Ranking badge */}
            <span
              className="absolute left-1 top-1 flex h-4 w-4 items-center justify-center rounded-full text-[8px] font-bold text-white sm:left-1.5 sm:top-1.5 sm:h-5 sm:w-5 sm:text-[9px]"
              style={{ backgroundColor: 'var(--color-signal)' }}
            >
              {i + 1}
            </span>
          </div>

          {/* Product information */}
          <div className="px-1.5 py-1.5 sm:px-2 sm:py-2">
            <p
              className="h-7 overflow-hidden text-[10px] font-medium leading-3.5 sm:text-[11px]"
              title={p.name}
            >
              {p.name}
            </p>

            <p className="mt-1 text-[10px] text-gray-700 sm:text-xs">
              {formatKes(p.price)}
            </p>

            <div className="mt-1 flex items-center justify-between gap-1 sm:mt-1.5">
              <span className="text-[10px] font-medium sm:text-xs">
                Items Sold
              </span>

              <span
                className="text-[10px] font-bold sm:text-xs"
                style={{ color: 'var(--color-signal)' }}
              >
                ~{p.unitsSold}
              </span>
            </div>
          </div>
        </div>
      ))}
    </div>
  </div>
</div>

  {/* Products by Category */}
  <div className="min-w-0">
    <div className="border border-gray-200 rounded-lg p-2.5 sm:p-3">
        <div className="mb-2 flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-1.5">
            <BarChart3
              className="h-4 w-4 shrink-0 sm:h-4.5 sm:w-4.5"
              style={{ color: 'var(--color-signal)' }}
            />

            <h2 className="truncate text-xs font-semibold sm:text-sm">
              Products by Category
            </h2>
          </div>

          <span className="shrink-0 text-[9px] text-gray-600 sm:text-[10px]">
            {products.length} total
          </span>
        </div>

        <div className="h-64 sm:h-72 md:h-80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={categoryBreakdown}
              layout="vertical"
              margin={{ top: 6, right: 12, left: 4, bottom: 0 }}
              barCategoryGap="30%"
            >
              <CartesianGrid horizontal={false} strokeDasharray="3 3" />

              <XAxis
                type="number"
                allowDecimals={false}

                
                tick={{ fontSize: 12, fill: '#1F2937', fontWeight: 600 }}
              />

              <YAxis
                type="category"
                dataKey="name"

              
                width={90}
                tick={{ fontSize: 12, fill: '#1F2937', fontWeight: 600 }}
              />

              <Tooltip
                cursor={{ fill: accent.soft, opacity: 0.35 }}
                content={({ active, payload }) => {
                  if (!active || !payload?.length) return null
                  const item = payload[0].payload

                  return (
                    <div className="border border-gray-200 px-2 py-1 text-[10px] shadow-sm" style={{ backgroundColor: 'var(--color-paper-raised)' }}>
                      <p className="font-semibold">{item.name}</p>
                      <p>
                        Products: <span className="font-medium">{item.count}</span>
                      </p>
                    </div>
                  )
                }}
              />

              <Bar
                dataKey="count"
                fill={accent.signal}
                radius={[0, 0, 0, 0]}
                barSize={27}
                isAnimationActive={false}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
        </div>
      </div>

    </div>

          

    

      {/* Recent Orders+ recent activity + Price Distribution */}
      <div className="grid gap-2 lg:grid-cols-3">


        <div className="border border-gray-200 p-3 rounded-lg">
          <div className="mb-2 flex items-center gap-1.5">
            <ArrowUpNarrowWide className="h-4.5 w-4.5" style={{ color: 'var(--color-signal)' }} />
            <h2 className="text-sm font-semibold">Price Distribution</h2>
          </div>
          <div className="h-45">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={priceDistribution} margin={{ top: 10, right: 4, left: 0, bottom: 0 }}>
                <CartesianGrid vertical={false} strokeDasharray="3 3" />
                <XAxis
                  dataKey="range"
                  tick={{ fontSize: 12, fill: '#1F2937', fontWeight: 600 }}
                />
                <YAxis
                  allowDecimals={false}
                  width={24}
                  tick={{ fontSize: 12, fill: '#1F2937', fontWeight: 600 }}
                />
                <Tooltip
                  cursor={{ fill: accent.soft, opacity: 0.35 }}
                  contentStyle={{ fontSize: '10px', padding: '6px' }}
                          content={({ active, payload }) => {
                  if (!active || !payload?.length) return null
                  const item = payload[0].payload

                  return (
                    <div className="border border-gray-200 px-2 py-1 text-[10px] shadow-sm" style={{ backgroundColor: 'var(--color-paper-raised)' }}>
                      <p className="font-semibold">{item.range}</p>
                      <p>
                        Products: <span className="font-medium">{item.count}</span>
                      </p>
                    </div>
                  )
                }}
                />
                <Bar dataKey="count" fill={accent.signal} radius={[2, 2, 0, 0]} maxBarSize={28} isAnimationActive={false} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="text-xs ml-10 pl-7.5 items-center justify-content text-center grid grid-cols-2 gap-1">
            {priceDistribution.map((p) => (
              <div key={p.range} className="flex items-center justify-between">
                <span className="text-gray-600">{p.range} ---  <span className="font-semibold ml-0.5" style={{ color: 'var(--color-text)' }}>{p.count} products</span></span>
                
              </div>
            ))}
          </div>
        </div>

              {/* Recent orders */}
      {filteredOrders.length > 0 && (
        <div className=" border border-gray-200 rounded-lg p-3">
          <div className="mb-2 flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <ShoppingCartPlus className="h-4.5 w-4.5" style={{ color: 'var(--color-signal)' }} />
              <h2 className="text-sm font-semibold">Recent Orders</h2>
            </div>
            <Link to="/admin/orders" className="flex items-center gap-0.5 text-sm font-medium accent-hover-text hover:underline">
              View all <ArrowRight className="h-2.5 w-2.5" />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-[11px]">
              <thead>
                <tr className="border-b border-gray-200 text-[10px] uppercase" style={{ color: 'var(--color-gray-600)' }}>
                  <th className="py-1.5 text-left font-semibold">Customer</th>
                  <th className="py-1.5 text-left font-semibold">Product</th>
                  <th className="py-1.5 text-left font-semibold">Status</th>
                  <th className="py-1.5 text-right font-semibold">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredOrders.slice(0, 5).map((o) => (
                  <tr key={o.id}>
                    <td className="py-1.5 font-bold" style={{ color: 'var(--color-gray-950)' }}>{o.customer}</td>
                    <td className="py-1.5 text-gray-700 font-medium">{o.product}</td>
                    <td className="py-1.5">
                      <span className="inline-flex px-1.5 py-0.5 text-xs font-medium" style={{ 
                       
                        color: statusColors[o.status]
                      }}>
                        {o.status}
                      </span>
                    </td>
                    <td className="py-1.5 text-right font-semibold">{formatKes(o.amount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}


        <div className=" border border-gray-200 rounded-lg p-3">
          <div className="mb-2 flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <Activity className="h-3.5 w-3.5" style={{ color: 'var(--color-signal)' }} />
              <h2 className="text-sm font-semibold">Recent Activity</h2>
            </div>
            <Link to="/admin/orders" className="flex items-center gap-0.5 text-sm font-medium accent-hover-text hover:underline">
              View all <ArrowRight className="h-2.5 w-2.5" />
            </Link>
          </div>
          <div className="space-y-1.5">
            {recentActivity.map((activity, i) => (
              <div key={i} className="flex items-start gap-2 rounded-md border border-gray-100 px-2 py-1.5">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md">
                  <activity.icon className="h-3 w-3" style={{ color: 'var(--color-signal)' }} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-medium text-gray-950">{activity.message}</p>
                  <p className="text-xs text-gray-500">{activity.time}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>



    </div>
  )
}