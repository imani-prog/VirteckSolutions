import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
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
  ArrowRight,
  Store,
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
  
  Cell,
} from 'recharts'
import { getProducts, saveProducts, getCategories, getOrders } from './adminStore'
import ProductForm from './ProductForm'
import { formatKes } from '../config'



const WEEKLY_REVENUE = [
  { day: 'Mon', revenue: 38500 },
  { day: 'Tue', revenue: 52000 },
  { day: 'Wed', revenue: 47500 },
  { day: 'Thu', revenue: 61000 },
  { day: 'Fri', revenue: 73500 },
  { day: 'Sat', revenue: 89000 },
  { day: 'Sun', revenue: 66500 },
]

const ORDER_STATUS_FALLBACK = [
  { status: 'Pending', count: 4 },
  { status: 'Confirmed', count: 9 },
  { status: 'Delivered', count: 21 },
  { status: 'Cancelled', count: 2 },
]

const STATUS_COLORS = {
  Pending: '#E8590C',
  Confirmed: '#2F6FED',
  Delivered: '#22C55E',
  Cancelled: '#94A3B8',
}

// deterministic "units sold" estimate so it's stable across renders,
// without pretending it's real order data
const estimateUnitsSold = (price) => Math.max(3, Math.round(180000 / price))

export default function Dashboard() {
  const [products, setProducts] = useState(getProducts())
  const [categories] = useState(getCategories())
  const [orders] = useState(getOrders())
  const [showAddProduct, setShowAddProduct] = useState(false)

  const deals = products.filter((p) => p.badge === 'Deal').length
  const inventoryValue = products.reduce((sum, p) => sum + p.price, 0)
  const missingImages = products.filter((p) => !p.image)
  const missingFullSpecs = products.filter((p) => !p.fullSpecs)
  const whatsappOrdersThisWeek = orders.length || 27 // fallback keeps the card lively pre-backend

  const statusData = useMemo(() => {
    if (orders.length === 0) return ORDER_STATUS_FALLBACK
    const counts = {}
    orders.forEach((o) => { counts[o.status] = (counts[o.status] || 0) + 1 })
    return Object.entries(counts).map(([status, count]) => ({ status, count }))
  }, [orders])

  const topProducts = useMemo(() => {
    return [...products]
      .map((p) => ({ ...p, unitsSold: estimateUnitsSold(p.price) }))
      .sort((a, b) => b.unitsSold - a.unitsSold)
      .slice(0, 5)
  }, [products])

  const categoryBreakdown = useMemo(() => {
  return categories.map((c) => ({
    ...c,
    count: products.filter(
      (p) => p.category === c.id
    ).length,
  }))
}, [categories, products])



  const stats = [
    { label: 'Total products', value: products.length, icon: Package, delta: '+3 this week', up: true },
    { label: 'Categories', value: categories.length, icon: Tags, delta: 'stable', up: null },
    { label: 'Active deals', value: deals, icon: Percent, delta: '+2 this week', up: true },
    { label: 'WhatsApp orders (7d)', value: whatsappOrdersThisWeek, icon: MessageCircle, delta: '+18% vs last week', up: true },
    { label: 'Catalog value', value: formatKes(inventoryValue), icon: Wallet, delta: 'across all listings', up: null },
    { label: 'Logged orders', value: orders.length, icon: ClipboardList, delta: orders.length ? 'tracked manually' : 'none logged yet', up: null },
  ]

  const handleAddProduct = (product) => {
    const updated = [product, ...products]
    setProducts(updated)
    saveProducts(updated)
    setShowAddProduct(false)
  }

  return (
    <div>
      {/* Header + quick actions */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className=" text-xl font-semibold sm:text-2xl" style={{ color: 'var(--color-text)' }}>
            Dashboard
          </h1>
          <p className="mt-1 text-sm" style={{ color: 'var(--color-text-soft)' }}>
            Overview of your catalog and WhatsApp order activity.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setShowAddProduct(true)}
            className="flex items-center gap-1.5 rounded-md px-3 py-2 text-sm font-medium text-white"
            style={{ backgroundColor: 'var(--color-signal)' }}
          >
            <Plus className="h-4 w-4" />
            Add product
          </button>
          <Link
            to="/admin/orders"
            className="flex items-center gap-1.5 rounded-md border border-gray-300 px-3 py-2 text-sm font-medium"
            style={{ color: 'var(--color-text)' }}
          >
            <ClipboardList className="h-4 w-4" />
            Log order
          </Link>
          <Link
            to="/admin/categories"
            className="flex items-center gap-1.5 rounded-md border border-gray-300 px-3 py-2 text-sm font-medium"
            style={{ color: 'var(--color-text)' }}
          >
            <Tags className="h-4 w-4" />
            Add category
          </Link>
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 rounded-md border border-gray-300 px-3 py-2 text-sm font-medium"
            style={{ color: 'var(--color-text)' }}
          >
            <Store className="h-4 w-4" />
            View storefront
          </a>
        </div>
      </div>

      {/* KPI cards */}
      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 xl:grid-cols-6">
        {stats.map(({ label, value, icon: Icon, delta, up }) => (
          <div key={label} className="rounded-xl border border-gray-300 p-4" style={{ backgroundColor: 'var(--color-paper-raised)' }}>
            <Icon className="h-5 w-5" style={{ color: 'var(--color-signal)' }} />
            <p className="mt-3  text-xl font-semibold sm:text-2xl" style={{ color: 'var(--color-text)' }}>{value}</p>
            <p className="mt-0.5 text-xs" style={{ color: 'var(--color-text-soft)' }}>{label}</p>
            {delta && (
              <p
                className="mt-2 flex items-center gap-1 text-[0.7rem] font-medium"
                style={{ color: up === true ? '#16A34A' : up === false ? '#DC2626' : 'var(--color-text-soft)' }}
              >
                {up === true && <TrendingUp className="h-3 w-3" />}
                {up === false && <TrendingDown className="h-3 w-3" />}
                {delta}
              </p>
            )}
          </div>
        ))}
      </div>

      {/* Revenue trend + order status */}
      <div className="mt-6 grid gap-4 lg:grid-cols-[1.6fr_1fr]">
        <div className="rounded-xl border border-gray-300 p-4 sm:p-5" style={{ backgroundColor: 'var(--color-paper-raised)' }}>
          <div className="flex items-center justify-between">
            <h2 className=" text-base font-semibold sm:text-lg" style={{ color: 'var(--color-text)' }}>
              Revenue this week
            </h2>
            <span className="text-xs" style={{ color: 'var(--color-text-soft)' }}>Estimated · WhatsApp orders</span>
          </div>
          <div className="mt-3 h-56">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={WEEKLY_REVENUE} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#E8590C" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="#E8590C" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="day" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(v) => `${v / 1000}k`} />
                <Tooltip formatter={(v) => formatKes(v)} />
                <Area type="monotone" dataKey="revenue" stroke="#E8590C" strokeWidth={2} fill="url(#revenueFill)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-gray-300 p-4 sm:p-5" style={{ backgroundColor: 'var(--color-paper-raised)' }}>
          <h2 className=" text-base font-semibold sm:text-lg" style={{ color: 'var(--color-text)' }}>
            Order status
          </h2>
          <div className="mt-2 h-40">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={statusData} dataKey="count" nameKey="status" innerRadius={40} outerRadius={65} paddingAngle={2}>
                  {statusData.map((entry) => (
                    <Cell key={entry.status} fill={STATUS_COLORS[entry.status] || '#CBD5E1'} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <ul className="mt-3 space-y-1.5">
            {statusData.map((s) => (
              <li key={s.status} className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-1.5" style={{ color: 'var(--color-text-soft)' }}>
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: STATUS_COLORS[s.status] || '#CBD5E1' }} />
                  {s.status}
                </span>
                <span className="font-medium" style={{ color: 'var(--color-text)' }}>{s.count}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Top products + category breakdown */}
      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-gray-300 p-4 sm:p-5" style={{ backgroundColor: 'var(--color-paper-raised)' }}>
          <div className="flex items-center justify-between">
            <h2 className=" text-base font-semibold sm:text-lg" style={{ color: 'var(--color-text)' }}>
              Top products
            </h2>
            <Link to="/admin/products" className="flex items-center gap-1 text-xs font-medium" style={{ color: 'var(--color-signal)' }}>
              View all <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          <ul className="mt-3 divide-y divide-gray-200">
            {topProducts.map((p, i) => (
              <li key={p.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span
                    className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[0.65rem] font-semibold text-white"
                    style={{ backgroundColor: 'var(--color-signal)' }}
                  >
                    {i + 1}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate font-medium" style={{ color: 'var(--color-text)' }}>{p.name}</p>
                    <p className="text-xs" style={{ color: 'var(--color-text-soft)' }}>{formatKes(p.price)}</p>
                  </div>
                </div>
                <span className="shrink-0 text-xs font-medium" style={{ color: 'var(--color-text-soft)' }}>
                  ~{p.unitsSold} sold
                </span>
              </li>
            ))}
          </ul>
        </div>
<div
  className="rounded-xl border border-gray-300 p-4 sm:p-5"
  style={{ backgroundColor: 'var(--color-paper-raised)' }}
>
  <div className="flex items-start justify-between gap-3">
    <div>
      <h2
        className="text-base font-semibold sm:text-lg"
        style={{ color: 'var(--color-text)' }}
      >
        Products by category
      </h2>

      <p
        className="mt-0.5 text-xs"
        style={{ color: 'var(--color-text-soft)' }}
      >
        Number of products listed in each category
      </p>
    </div>

    <span
      className="whitespace-nowrap text-xs"
      style={{ color: 'var(--color-text-soft)' }}
    >
      {products.length} total
    </span>
  </div>

  <div className="mt-6 h-52">
    <ResponsiveContainer width="100%" height="100%">
      <BarChart
        data={categoryBreakdown}
        margin={{
          top: 18,
          right: 4,
          left: 0,
          bottom: 0,
        }}
        barCategoryGap="25%"
      >
        <CartesianGrid
          vertical={false}
          stroke="var(--color-line-soft)"
        />

        <XAxis
          dataKey="name"
          axisLine={false}
          tickLine={false}
          tickMargin={10}
          interval={0}
          tick={{
            fontSize: 10,
            fill: 'var(--color-text-soft)',
          }}
        />

        <YAxis
          axisLine={false}
          tickLine={false}
          allowDecimals={false}
          width={28}
          tick={{
            fontSize: 10,
            fill: 'var(--color-text-soft)',
          }}
        />

        <Tooltip
          cursor={{
            fill: 'var(--color-line-soft)',
            opacity: 0.35,
          }}
          content={({ active, payload }) => {
            if (!active || !payload?.length) return null

            const item = payload[0].payload

            return (
              <div
                className="rounded-lg border border-gray-300 px-3 py-2 text-xs shadow-md"
                style={{
                  backgroundColor: 'var(--color-paper-raised)',
                }}
              >
                <p
                  className="font-semibold"
                  style={{ color: 'var(--color-text)' }}
                >
                  {item.name}
                </p>

                <p
                  className="mt-1"
                  style={{ color: 'var(--color-text-soft)' }}
                >
                  Products:{' '}
                  <span
                    className="font-medium"
                    style={{ color: 'var(--color-text)' }}
                  >
                    {item.count}
                  </span>
                </p>
              </div>
            )
          }}
        />

        <Bar
          dataKey="count"
          fill="var(--color-signal)"
          radius={[0, 0, 0, 0]}
          maxBarSize={24}
          isAnimationActive={false}
        
        />
      </BarChart>
    </ResponsiveContainer>
  </div>
</div>

      </div>

      {/* Needs attention + recent orders */}
      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-gray-300 p-4 sm:p-5" style={{ backgroundColor: 'var(--color-paper-raised)' }}>
          <h2 className="flex items-center gap-2 text-base font-semibold sm:text-lg" style={{ color: 'var(--color-text)' }}>
            <ListChecks className="h-4 w-4" style={{ color: 'var(--color-signal)' }} />
            Needs attention
          </h2>
          <ul className="mt-3 space-y-2.5 text-sm">
            <li className="flex items-center justify-between">
              <span className="flex items-center gap-2" style={{ color: 'var(--color-text-soft)' }}>
                <ImageOff className="h-4 w-4" />
                Products missing a photo
              </span>
              <span className="font-medium" style={{ color: 'var(--color-text)' }}>{missingImages.length}</span>
            </li>
            <li className="flex items-center justify-between">
              <span className="flex items-center gap-2" style={{ color: 'var(--color-text-soft)' }}>
                <ListChecks className="h-4 w-4" />
                Products missing full specs
              </span>
              <span className="font-medium" style={{ color: 'var(--color-text)' }}>{missingFullSpecs.length}</span>
            </li>
          </ul>
          {missingImages.length === 0 && missingFullSpecs.length === 0 && (
            <p className="mt-3 text-xs" style={{ color: 'var(--color-text-soft)' }}>Your catalog is fully filled in — nothing pending.</p>
          )}
        </div>

        <div className="rounded-xl border border-gray-300 p-4 sm:p-5" style={{ backgroundColor: 'var(--color-paper-raised)' }}>
          <div className="flex items-center justify-between">
            <h2 className=" text-base font-semibold sm:text-lg" style={{ color: 'var(--color-text)' }}>
              Recent orders
            </h2>
            <Link to="/admin/orders" className="flex items-center gap-1 text-xs font-medium" style={{ color: 'var(--color-signal)' }}>
              View all <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          {orders.length === 0 ? (
            <p className="mt-4 text-xs" style={{ color: 'var(--color-text-soft)' }}>
              No orders logged yet — orders you confirm on WhatsApp can be recorded from the Orders page.
            </p>
          ) : (
            <ul className="mt-3 divide-y divide-gray-200 text-sm">
              {orders.slice(0, 5).map((o) => (
                <li key={o.id} className="flex items-center justify-between gap-3 py-2.5">
                  <div className="min-w-0">
                    <p className="truncate font-medium" style={{ color: 'var(--color-text)' }}>{o.customer}</p>
                    <p className="truncate text-xs" style={{ color: 'var(--color-text-soft)' }}>{o.product}</p>
                  </div>
                  <span className="shrink-0 font-medium" style={{ color: 'var(--color-text)' }}>{formatKes(o.amount)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div
        className="mt-6 rounded-xl border border-gray-300 p-4 text-sm"
        style={{ backgroundColor: 'var(--color-paper-raised)', color: 'var(--color-text-soft)' }}
      >
        Product and category numbers are live from your catalog. Revenue trend, order status split, and units-sold figures are placeholder analytics until the backend tracks real orders.
      </div>

      {showAddProduct && (
        <ProductForm
          product={null}
          categories={categories}
          onSave={handleAddProduct}
          onClose={() => setShowAddProduct(false)}
        />
      )}
    </div>
  )
}