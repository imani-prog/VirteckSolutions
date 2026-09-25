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
  Star,
  ArrowRight,
  Store,
  Boxes,
  Eye,
  Activity,
  AlertCircle,
  Zap,
  Clock,
  Target,
  TrendingDown as TrendDown,
  BarChart3,
  Layers,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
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
  Cell,
  RadialBarChart,
  RadialBar,
  Legend,
} from 'recharts'
import { getProducts, saveProducts, getCategories, getOrders } from './adminStore'
import ProductForm from './ProductForm'
import { formatKes } from '../config'

const WEEKLY_REVENUE = [
  { day: 'Mon', revenue: 38500 },
  { day: 'Tue', revenue: 92700 },
  { day: 'Wed', revenue: 47500 },
  { day: 'Thu', revenue: 81000 },
  { day: 'Fri', revenue: 53500 },
  { day: 'Sat', revenue: 89000 },
  { day: 'Sun', revenue: 20500 },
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

const estimateUnitsSold = (price) => Math.max(3, Math.round(180000 / price))

function DashboardMiniCard({ label, value, detail, icon: Icon, trend, trendValue }) {
  return (
    <div className="flex items-center gap-2 rounded-md border border-gray-200 px-2.5 py-2 transition-colors hover:border-gray-300">
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md" >
        <Icon className="h-3.5 w-3.5 text-orange-600" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-[10px] font-medium uppercase tracking-wide text-gray-700">{label}</p>
        <div className="flex items-baseline gap-1.5">
          <p className="truncate text-sm font-bold">{value}</p>
          {trend && (
            <span className={`flex items-center gap-0.5 text-[10px] font-medium ${trend === 'up' ? 'text-green-600' : trend === 'down' ? 'text-red-600' : 'text-gray-500'}`}>
              {trend === 'up' ? <TrendingUp className="h-2.5 w-2.5" /> : trend === 'down' ? <TrendingDown className="h-2.5 w-2.5" /> : null}
              {trendValue}
            </span>
          )}
        </div>
        <p className="truncate text-[10px]" style={{ color: 'var(--color-text-soft)' }}>{detail}</p>
      </div>
    </div>
  )
}

export default function Dashboard() {
  const [products, setProducts] = useState(getProducts())
  const [categories] = useState(getCategories())
  const [orders] = useState(getOrders())
  const [showAddProduct, setShowAddProduct] = useState(false)

  const deals = products.filter((p) => p.badge === 'Deal').length
  const inventoryValue = products.reduce((sum, p) => sum + p.price, 0)
  const missingImages = products.filter((p) => !p.image)
  const missingFullSpecs = products.filter((p) => !p.fullSpecs)
  const lowStockProducts = products.filter((p) => p.availability === 'low-stock')
  const outOfStockProducts = products.filter((p) => p.availability === 'out-of-stock')
  const whatsappOrdersThisWeek = orders.length || 27
  const averagePrice = products.length ? Math.round(inventoryValue / products.length) : 0
  const catalogCompletion = products.length
    ? Math.round(((products.length - missingImages.length + products.length - missingFullSpecs.length) / (products.length * 2)) * 100)
    : 0
  const topCategory = categories
    .map((category) => ({ ...category, count: products.filter((product) => product.category === category.id).length }))
    .sort((a, b) => b.count - a.count)[0]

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

  const performanceMetrics = useMemo(() => {
    const totalOrders = orders.length || 36
    const delivered = statusData.find((s) => s.status === 'Delivered')?.count || 0
    const cancelled = statusData.find((s) => s.status === 'Cancelled')?.count || 0
    const completionRate = totalOrders > 0 ? Math.round((delivered / totalOrders) * 100) : 0
    const cancelRate = totalOrders > 0 ? Math.round((cancelled / totalOrders) * 100) : 0
    const avgOrderValue = totalOrders > 0 ? Math.round(inventoryValue / 10) : 0
    
    return [
      { label: 'Completion Rate', value: completionRate, target: 85, fill: '#22C55E' },
      { label: 'Cancel Rate', value: cancelRate, target: 5, fill: '#DC2626' },
      { label: 'Avg Order', value: avgOrderValue, target: 0, fill: '#E8590C' },
    ]
  }, [orders, statusData, inventoryValue])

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
    { label: 'Orders (7d)', value: whatsappOrdersThisWeek, icon: MessageCircle, delta: '+18%', trend: 'up' },
    { label: 'Catalog Value', value: formatKes(inventoryValue), icon: Wallet, delta: '+12%', trend: 'up' },
    { label: 'Logged Orders', value: orders.length, icon: ClipboardList, delta: orders.length > 0 ? 'tracked' : 'none', trend: 'neutral' },
    { label: 'Avg Price', value: formatKes(averagePrice), icon: Activity, delta: 'catalog avg', trend: 'neutral' },
    { label: 'Catalog Health', value: `${catalogCompletion}%`, icon: Boxes, delta: catalogCompletion >= 80 ? 'good' : 'needs work', trend: catalogCompletion >= 80 ? 'up' : 'down' },
  ]

  const handleAddProduct = (product) => {
    const updated = [product, ...products]
    setProducts(updated)
    saveProducts(updated)
    setShowAddProduct(false)
  }

  return (
    <div className="space-y-3">
      {/* Header + quick actions */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-lg font-bold sm:text-xl" >
            Dashboard
          </h1>
          <p className="text-xs text-gray-500" >
            Overview of your catalog and order activity
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setShowAddProduct(true)}
            className="flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-medium text-white cursor-pointer"
            style={{ backgroundColor: 'var(--color-signal)' }}
          >
            <Plus className="h-3 w-3" />
            Add Product
          </button>
          <Link
            to="/admin/orders"
            className="flex items-center gap-1 rounded-md border border-gray-300 px-2.5 py-1.5 text-xs font-medium hover:bg-orange-600 hover:text-white hover:cursor-pointer hover:font-bold"
            
          >
            <ClipboardList className="h-3 w-3" />
            Orders
          </Link>
          <Link
            to="/admin/categories"
            className="flex items-center gap-1 rounded-md border border-gray-300 px-2.5 py-1.5 text-xs font-medium hover:cursor-pointer hover:bg-orange-600 hover:text-white hover:font-bold"
           
          >
            <Tags className="h-3 w-3" />
            Categories
          </Link>
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 rounded-md border border-gray-300 px-2.5 py-1.5 text-xs font-medium hover:cursor-pointer hover:bg-orange-600 hover:text-white hover:font-bold"
           
          >
            <Store className="h-3 w-3" />
            Store
          </a>
        </div>
      </div>

      {/* KPI cards - more compact */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-8">
        {stats.map(({ label, value, icon: Icon, delta, trend }) => (
          <div key={label} className=" border border-gray-200 px-2.5 py-2 transition-colors hover:border-gray-300 hover:cursor-pointer" >
            <div className="flex items-center justify-between gap-1.5">
              <Icon className="h-4.5 w-4.5" style={{ color: 'var(--color-signal)' }} />
              {trend === 'up' && <TrendingUp className="h-3 w-3 text-green-600" />}
              {trend === 'down' && <TrendingDown className="h-3 w-3 text-red-600" />}
            </div>
            <p className="mt-1 truncate text-sm font-bold sm:text-base">{value}</p>
            <p className="truncate text-xs font-medium text-gray-700">{label}</p>
            {delta && (
              <p className={`mt-0.5 truncate text-[10px] font-medium ${trend === 'up' ? 'text-green-600' : trend === 'down' ? 'text-red-600' : ''}`} style={trend === 'neutral' ? { color: 'var(--color-orange-500)' } : undefined}>
                {delta}
              </p>
            )}
          </div>
        ))}
      </div>

      {/* Quick actions + mini stats */}
      <div className="grid gap-2 md:grid-cols-3">


        {/* <div className="rounded-lg border border-gray-200 p-3" style={{ backgroundColor: 'var(--color-paper-raised)' }}>
          <div className="mb-2 flex items-center gap-1.5">
            <Zap className="h-3.5 w-3.5" style={{ color: 'var(--color-signal)' }} />
            <h3 className="text-xs font-semibold" style={{ color: 'var(--color-text)' }}>Quick Actions</h3>
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            <button
              onClick={() => setShowAddProduct(true)}
              className="flex items-center gap-1.5 rounded-md border border-gray-200 px-2 py-1.5 text-[11px] font-medium transition-colors hover:border-gray-300 hover:bg-gray-50"
            >
              <Plus className="h-3 w-3" style={{ color: 'var(--color-signal)' }} />
              Add Product
            </button>
            <Link
              to="/admin/orders"
              className="flex items-center gap-1.5 rounded-md border border-gray-200 px-2 py-1.5 text-[11px] font-medium transition-colors hover:border-gray-300 hover:bg-gray-50"
            >
              <ClipboardList className="h-3 w-3" style={{ color: 'var(--color-signal)' }} />
              Log Order
            </Link>
            <Link
              to="/admin/products"
              className="flex items-center gap-1.5 rounded-md border border-gray-200 px-2 py-1.5 text-[11px] font-medium transition-colors hover:border-gray-300 hover:bg-gray-50"
            >
              <Package className="h-3 w-3" style={{ color: 'var(--color-signal)' }} />
              View Products
            </Link>
            <Link
              to="/admin/categories"
              className="flex items-center gap-1.5 rounded-md border border-gray-200 px-2 py-1.5 text-[11px] font-medium transition-colors hover:border-gray-300 hover:bg-gray-50"
            >
              <Tags className="h-3 w-3" style={{ color: 'var(--color-signal)' }} />
              Manage
            </Link>
          </div>
        </div> */}

        {/* <div className="rounded-lg border border-gray-200 p-3" style={{ backgroundColor: 'var(--color-paper-raised)' }}>
          <div className="mb-2 flex items-center gap-1.5">
            <AlertCircle className="h-3.5 w-3.5" style={{ color: 'var(--color-signal)' }} />
            <h3 className="text-xs font-semibold" style={{ color: 'var(--color-text)' }}>Inventory Alerts</h3>
          </div>
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[11px]">
              <span className="flex items-center gap-1.5" style={{ color: 'var(--color-text-soft)' }}>
                <AlertTriangle className="h-3 w-3 text-amber-500" />
                Low stock
              </span>
              <span className="font-semibold" style={{ color: 'var(--color-text)' }}>{lowStockProducts.length}</span>
            </div>
            <div className="flex items-center justify-between text-[11px]">
              <span className="flex items-center gap-1.5" style={{ color: 'var(--color-text-soft)' }}>
                <ImageOff className="h-3 w-3 text-red-500" />
                Out of stock
              </span>
              <span className="font-semibold" style={{ color: 'var(--color-text)' }}>{outOfStockProducts.length}</span>
            </div>
            <div className="flex items-center justify-between text-[11px]">
              <span className="flex items-center gap-1.5" style={{ color: 'var(--color-text-soft)' }}>
                <ListChecks className="h-3 w-3 text-orange-500" />
                Missing specs
              </span>
              <span className="font-semibold" style={{ color: 'var(--color-text)' }}>{missingFullSpecs.length}</span>
            </div>
          </div>
        </div> */}



        {/* <div className="rounded-lg border border-gray-200 p-3" style={{ backgroundColor: 'var(--color-paper-raised)' }}>
          <div className="mb-2 flex items-center gap-1.5">
          </div>

        </div> */}
      </div>

      {/* Revenue trend + order status */}
      <div className="grid gap-2 lg:grid-cols-2 py-1">
          <div className=" border border-gray-200 p-3" >
            <div className="mb-2 flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <TrendingUp className="h-4.5 w-4.5 text-green-700" />
                <h2 className="text-sm font-semibold">Revenue This Week</h2>
              </div>
              <span className="text-[10px] text-gray-700" >Est. WhatsApp orders</span>
            </div>
            <div className="h-58">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={WEEKLY_REVENUE} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#E8590C" stopOpacity={0.35} />
                      <stop offset="100%" stopColor="#E8590C" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis
                    dataKey="day"
                    tick={{ fontSize: 12, fill: '#1F2937',fontWeight: 600 }}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 11, fill: '#1F2937',fontWeight: 600 }}
                    tickLine={false}
                    tickFormatter={(v) => `${v / 1000}k`}
                  />
                  <Tooltip formatter={(v) => formatKes(v)} contentStyle={{ fontSize: '11px', padding: '6px' }} />
                  <Area type="monotone" dataKey="revenue" stroke="#E8590C" strokeWidth={2} fill="url(#revenueFill)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

        <div className="grid gap-2 lg:grid-cols-2">
              <div className=" border border-gray-200 p-3">
                <div className="flex items-center gap-1.5">
                  <ClipboardList className="h-3.5 w-3.5" style={{ color: 'var(--color-signal)' }} />
                  <h2 className="text-sm font-semibold" >Order Status</h2>
                </div>
                <div className="h-58">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={statusData} dataKey="count" nameKey="status" innerRadius={55} outerRadius={100} paddingAngle={2}>
                        {statusData.map((entry) => (
                          <Cell key={entry.status} fill={STATUS_COLORS[entry.status] || '#CBD5E1'} />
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
                      <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: STATUS_COLORS[s.status] || '#CBD5E1' }} />
                      <span className="font-medium text-gray-700">{s.status}</span>
                      <span className="font-bold">{s.count}</span>
                    </div>
                  ))}
                </div>
              </div>

                <div className=" border border-gray-200 p-3" >
                <div className="mb-2 flex items-center gap-1.5">
                  <Activity className="h-3.5 w-3.5" style={{ color: 'var(--color-signal)' }} />
                  <h3 className="text-xs font-semibold" >Live Metrics</h3>
                </div>
                <div className="space-y-1.5">
                  <DashboardMiniCard 
                    label="Conversion" 
                    value="4.2%" 
                    detail="orders per product" 
                    icon={Target} 
                  />
                  <DashboardMiniCard 
                    label="Top Category" 
                    value={topCategory?.name || 'N/A'} 
                    detail={`${topCategory?.count || 0} products`} 
                    icon={Tags} 
                  />
                  <DashboardMiniCard
                    label="Avg Price"
                    value={formatKes(averagePrice)}
                    detail="across catalog"
                    icon={Percent}
                  />
                </div>
              </div>

        </div>
      </div>

    
      {/* Top products + category breakdown */}
      <div className="grid gap-2 lg:grid-cols-2">
        <div
          className="border border-gray-200 p-3"
          style={{ backgroundColor: 'var(--color-paper-raised)' }}
        >
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <Star
                className="h-4.5 w-4.5"
                style={{ color: 'var(--color-signal)' }}
              />
              <h2
                className="text-sm font-semibold"
                style={{ color: 'var(--color-text)' }}
              >
                Top Selling Products
              </h2>
            </div>

            <Link
              to="/admin/products"
              className="flex items-center gap-0.5 text-[10px] font-medium"
              style={{ color: 'var(--color-signal)' }}
            >
              View all
              <ArrowRight className="h-2.5 w-2.5" />
            </Link>
          </div>

          {/* Horizontal product cards */}
          <div className="overflow-x-auto">
            <div className="flex min-w-max gap-3.5">
              {topProducts.slice(0, 5).map((p, i) => (
                <div
                  key={p.id}
                  className="group w-49.5 shrink-0 overflow-hidden border border-gray-200 bg-gray-50 transition-colors hover:border-gray-300"
                >
                  {/* Product image */}
                  <div className="relative flex h-25 items-center justify-center bg-gray-100 p-2">
                    {p.image ? (
                      <img
                        src={p.image}
                        alt={p.name}
                        className="h-full w-full object-contain transition-transform duration-200 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center">
                        <ImageOff className="h-7 w-7 text-gray-300" />
                      </div>
                    )}

                    {/* Ranking badge */}
                    <span
                      className="absolute left-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-full text-[9px] font-bold text-white"
                      style={{ backgroundColor: 'var(--color-signal)' }}
                    >
                      {i + 1}
                    </span>
                  </div>

                  {/* Product information */}
                  <div className="px-2 py-2">
                    <p
                      className="h-7 overflow-hidden text-[10px] font-semibold leading-3.5"
                      style={{ color: 'var(--color-text)' }}
                      title={p.name}
                    >
                      {p.name}
                    </p>

                    <p
                      className="mt-1 text-[9px] text-gray-600"
                  
                    >
                      {formatKes(p.price)}
                    </p>

                    <div className="mt-1.5 flex items-center justify-between">
                      <span
                        className="text-[9px]"
                        style={{ color: 'var(--color-text-soft)' }}
                      >
                        Sold
                      </span>

                      <span
                        className="text-[10px] font-bold"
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

        <div className="">
          <div className="border border-gray-200 p-3">
            <div className="mb-2 flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <BarChart3
                  className="h-4.5 w-4.5"
                  style={{ color: 'var(--color-signal)' }}
                />
                <h2 className="text-sm font-semibold">Products by Category</h2>
              </div>

              <span className="text-[10px] text-gray-600">
                {products.length} total
              </span>
            </div>

            <div className="h-62">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={categoryBreakdown}
                  margin={{ top: 10, right: 4, left: 0, bottom: 0 }}
                  barCategoryGap="25%"
                >
                  <CartesianGrid vertical={false} />

                  <XAxis
                    dataKey="name"
                    tickLine={false}
                    tickMargin={8}
                    interval={0}
                    tick={{
                      fontSize: 11,
                      fill: '#1F2937',
                      fontWeight: 600,
                    }}
                  />

                  <YAxis
                    tickLine={false}
                    allowDecimals={false}
                    width={24}
                    tick={{
                      fontSize: 11,
                      fill: '#1F2937',
                      fontWeight: 600,
                    }}
                  />

                  <Tooltip
                    cursor={{
                      fill: 'var(--color-blue-200)',
                      opacity: 0.35,
                    }}
                    content={({ active, payload }) => {
                      if (!active || !payload?.length) return null

                      const item = payload[0].payload

                      return (
                        <div className="border border-gray-200 px-2 py-1 text-[10px] shadow-sm">
                          <p className="font-semibold">{item.name}</p>
                          <p>
                            Products:{' '}
                            <span className="font-medium">
                              {item.count}
                            </span>
                          </p>
                        </div>
                      )
                    }}
                  />

                  <Bar
                    dataKey="count"
                    fill="var(--color-blue-900)"
                    radius={[0, 0, 0, 0]}
                    maxBarSize={20}
                    isAnimationActive={false}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>


          

      {/* Price distribution + performance metrics */}
      <div className="grid gap-2 lg:grid-cols-3">
        <div className="border border-gray-200 p-3" style={{ backgroundColor: 'var(--color-paper-raised)' }}>
          <div className="mb-2 flex items-center gap-1.5">
            <Layers className="h-3.5 w-3.5" style={{ color: 'var(--color-signal)' }} />
            <h2 className="text-sm font-semibold" style={{ color: 'var(--color-text)' }}>Price Distribution</h2>
          </div>
          <div className="h-28">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={priceDistribution} margin={{ top: 10, right: 4, left: 0, bottom: 0 }}>
                <CartesianGrid vertical={false} stroke="var(--color-line-soft)" />
                <XAxis
                  dataKey="range"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 9, fill: 'var(--color-text-soft)' }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  allowDecimals={false}
                  width={24}
                  tick={{ fontSize: 9, fill: 'var(--color-text-soft)' }}
                />
                <Tooltip
                  cursor={{ fill: 'var(--color-line-soft)', opacity: 0.35 }}
                  contentStyle={{ fontSize: '10px', padding: '6px' }}
                />
                <Bar dataKey="count" fill="#2F6FED" radius={[2, 2, 0, 0]} maxBarSize={28} isAnimationActive={false} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 grid grid-cols-2 gap-1.5 text-[10px]">
            {priceDistribution.map((p) => (
              <div key={p.range} className="flex items-center justify-between">
                <span style={{ color: 'var(--color-text-soft)' }}>{p.range}</span>
                <span className="font-semibold" style={{ color: 'var(--color-text)' }}>{p.count} products</span>
              </div>
            ))}
          </div>
        </div>

<div
  className="border border-gray-200 p-3"
  style={{ backgroundColor: 'var(--color-paper-raised)' }}
>
  <div className="mb-4 flex items-center justify-between">
    <div className="flex items-center gap-1.5">
      <Target
        className="h-3.5 w-3.5"
        style={{ color: 'var(--color-signal)' }}
      />

      <h2
        className="text-sm font-semibold"
        style={{ color: 'var(--color-text)' }}
      >
        Revenue
      </h2>
    </div>

    <span
      className="text-[10px]"
      style={{ color: 'var(--color-text-soft)' }}
    >
      September 2026
    </span>
  </div>

  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
    <div>
      <p
        className="text-[10px] font-medium"
        style={{ color: 'var(--color-text-soft)' }}
      >
        Total revenue
      </p>

      <p
        className="mt-1 text-2xl font-semibold tracking-tight"
        style={{ color: 'var(--color-text)' }}
      >
        KSh 48,650
      </p>

      <div className="mt-1 flex items-center gap-1.5">
        <span
          className="text-[10px] font-semibold"
          style={{ color: 'var(--color-signal)' }}
        >
          +12.8%
        </span>

        <span
          className="text-[10px]"
          style={{ color: 'var(--color-text-soft)' }}
        >
          vs last month
        </span>
      </div>
    </div>

    <div className="border-t border-gray-200 pt-3 sm:border-l sm:border-t-0 sm:pl-5 sm:pt-0">
      <p
        className="text-[10px] font-medium"
        style={{ color: 'var(--color-text-soft)' }}
      >
        Estimated profit
      </p>

      <p
        className="mt-1 text-2xl font-semibold tracking-tight"
        style={{ color: 'var(--color-text)' }}
      >
        KSh 13,450
      </p>

      <div className="mt-1 flex items-center gap-1.5">
        <span
          className="text-[10px] font-semibold"
          style={{ color: 'var(--color-signal)' }}
        >
          27.6%
        </span>

        <span
          className="text-[10px]"
          style={{ color: 'var(--color-text-soft)' }}
        >
          profit margin
        </span>
      </div>
    </div>
  </div>

  <div className="mt-5">
    <div className="mb-1.5 flex items-center justify-between gap-3">
      <span
        className="text-[10px]"
        style={{ color: 'var(--color-text-soft)' }}
      >
        Monthly revenue target
      </span>

      <span
        className="text-[10px] font-semibold"
        style={{ color: 'var(--color-text)' }}
      >
        KSh 48,650 / KSh 75,000
      </span>
    </div>

    <div
      className="h-1.5 overflow-hidden rounded-full"
      style={{ backgroundColor: 'var(--color-paper)' }}
    >
      <div
        className="h-full rounded-full"
        style={{
          width: '64.9%',
          backgroundColor: 'var(--color-signal)',
        }}
      />
    </div>

    <p
      className="mt-1 text-[10px]"
      style={{ color: 'var(--color-text-soft)' }}
    >
      KSh 26,350 remaining to reach the monthly target
    </p>
  </div>

  <div className="mt-4 grid grid-cols-3 gap-3 border-t border-gray-200 pt-4">
    <div>
      <p
        className="text-xs font-semibold"
        style={{ color: 'var(--color-text)' }}
      >
        KSh 8,420
      </p>

      <p
        className="mt-0.5 text-[10px]"
        style={{ color: 'var(--color-text-soft)' }}
      >
        Today
      </p>
    </div>

    <div>
      <p
        className="text-xs font-semibold"
        style={{ color: 'var(--color-text)' }}
      >
        KSh 19,780
      </p>

      <p
        className="mt-0.5 text-[10px]"
        style={{ color: 'var(--color-text-soft)' }}
      >
        This week
      </p>
    </div>

    <div>
      <p
        className="text-xs font-semibold"
        style={{ color: 'var(--color-text)' }}
      >
        KSh 26,300
      </p>

      <p
        className="mt-0.5 text-[10px]"
        style={{ color: 'var(--color-text-soft)' }}
      >
        Last 7 days
      </p>
    </div>
  </div>
</div>

<div
  className="border border-gray-200 p-3"
  style={{ backgroundColor: 'var(--color-paper-raised)' }}
>
  <div className="mb-3 flex items-center justify-between">
    <div className="flex items-center gap-1.5">
      <Zap
        className="h-3.5 w-3.5"
        style={{ color: 'var(--color-signal)' }}
      />

      <h2
        className="text-sm font-semibold"
        style={{ color: 'var(--color-text)' }}
      >
        Transactions
      </h2>
    </div>

    <span
      className="text-[10px]"
      style={{ color: 'var(--color-text-soft)' }}
    >
      Order activity
    </span>
  </div>

  <div className="flex items-start justify-between gap-4">
    <div>
      <p
        className="text-2xl font-semibold tracking-tight"
        style={{ color: 'var(--color-text)' }}
      >
        30
      </p>

      <div className="mt-1 flex items-center gap-1.5">
        <span
          className="text-[10px] font-semibold"
          style={{ color: 'var(--color-signal)' }}
        >
          +6
        </span>

        <span
          className="text-[10px]"
          style={{ color: 'var(--color-text-soft)' }}
        >
          orders this week
        </span>
      </div>
    </div>

    <div
      className="rounded-md px-2 py-1.5 text-right"
      style={{ backgroundColor: 'var(--color-paper)' }}
    >
      <p
        className="text-[10px]"
        style={{ color: 'var(--color-text-soft)' }}
      >
        Conversion
      </p>

      <p
        className="mt-0.5 text-xs font-semibold"
        style={{ color: 'var(--color-text)' }}
      >
        78.4%
      </p>
    </div>
  </div>

  <div className="mt-4 grid grid-cols-3 gap-2">
    <div
      className="rounded-md p-2"
      style={{ backgroundColor: 'var(--color-paper)' }}
    >
      <p
        className="text-sm font-semibold"
        style={{ color: 'var(--color-text)' }}
      >
        12
      </p>

      <p
        className="mt-0.5 text-[10px]"
        style={{ color: 'var(--color-text-soft)' }}
      >
        Pending
      </p>
    </div>

    <div
      className="rounded-md p-2"
      style={{ backgroundColor: 'var(--color-paper)' }}
    >
      <p
        className="text-sm font-semibold"
        style={{ color: 'var(--color-text)' }}
      >
        8
      </p>

      <p
        className="mt-0.5 text-[10px]"
        style={{ color: 'var(--color-text-soft)' }}
      >
        Confirmed
      </p>
    </div>

    <div
      className="rounded-md p-2"
      style={{ backgroundColor: 'var(--color-paper)' }}
    >
      <p
        className="text-sm font-semibold"
        style={{ color: 'var(--color-text)' }}
      >
        10
      </p>

      <p
        className="mt-0.5 text-[10px]"
        style={{ color: 'var(--color-text-soft)' }}
      >
        Delivered
      </p>
    </div>
  </div>

  <div className="mt-3 flex items-center justify-between">
    <div className="flex items-center gap-1.5">
      <span
        className="h-1.5 w-1.5 rounded-full"
        style={{ backgroundColor: 'var(--color-signal)' }}
      />

      <span
        className="text-[10px]"
        style={{ color: 'var(--color-text-soft)' }}
      >
        WhatsApp orders
      </span>

      <span
        className="text-[10px] font-semibold"
        style={{ color: 'var(--color-text)' }}
      >
        18
      </span>
    </div>

    <span
      className="text-[10px]"
      style={{ color: 'var(--color-text-soft)' }}
    >
      30 total orders
    </span>
  </div>
</div>


      </div>

      {/* Recent Orders+ recent activity */}
      <div className="grid gap-2 lg:grid-cols-2">

              {/* Recent orders */}
      {orders.length > 0 && (
        <div className=" border border-gray-200 p-3" style={{ backgroundColor: 'var(--color-paper-raised)' }}>
          <div className="mb-2 flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <ClipboardList className="h-3.5 w-3.5" style={{ color: 'var(--color-signal)' }} />
              <h2 className="text-sm font-semibold" style={{ color: 'var(--color-text)' }}>Recent Orders</h2>
            </div>
            <Link to="/admin/orders" className="flex items-center gap-0.5 text-[10px] font-medium" style={{ color: 'var(--color-signal)' }}>
              View all <ArrowRight className="h-2.5 w-2.5" />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-[11px]">
              <thead>
                <tr className="border-b border-gray-200 text-[10px] uppercase" style={{ color: 'var(--color-text-soft)' }}>
                  <th className="py-1.5 text-left font-semibold">Customer</th>
                  <th className="py-1.5 text-left font-semibold">Product</th>
                  <th className="py-1.5 text-left font-semibold">Status</th>
                  <th className="py-1.5 text-right font-semibold">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {orders.slice(0, 5).map((o) => (
                  <tr key={o.id}>
                    <td className="py-1.5 font-medium" style={{ color: 'var(--color-text)' }}>{o.customer}</td>
                    <td className="py-1.5" style={{ color: 'var(--color-text-soft)' }}>{o.product}</td>
                    <td className="py-1.5">
                      <span className="inline-flex rounded px-1.5 py-0.5 text-[10px] font-medium" style={{ 
                        backgroundColor: STATUS_COLORS[o.status] + '20',
                        color: STATUS_COLORS[o.status]
                      }}>
                        {o.status}
                      </span>
                    </td>
                    <td className="py-1.5 text-right font-semibold" style={{ color: 'var(--color-text)' }}>{formatKes(o.amount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}


        <div className=" border border-gray-200 p-3" style={{ backgroundColor: 'var(--color-paper-raised)' }}>
          <div className="mb-2 flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5" style={{ color: 'var(--color-signal)' }} />
              <h2 className="text-sm font-semibold" style={{ color: 'var(--color-text)' }}>Recent Activity</h2>
            </div>
            <Link to="/admin/orders" className="flex items-center gap-0.5 text-[10px] font-medium" style={{ color: 'var(--color-signal)' }}>
              View all <ArrowRight className="h-2.5 w-2.5" />
            </Link>
          </div>
          <div className="space-y-1.5">
            {recentActivity.map((activity, i) => (
              <div key={i} className="flex items-start gap-2 rounded-md border border-gray-100 px-2 py-1.5">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-gray-100">
                  <activity.icon className="h-3 w-3" style={{ color: 'var(--color-signal)' }} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[11px] font-medium" style={{ color: 'var(--color-text)' }}>{activity.message}</p>
                  <p className="text-[10px]" style={{ color: 'var(--color-text-soft)' }}>{activity.time}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>


      <div className="rounded-md border border-gray-200 px-3 py-2 text-[11px]" style={{ backgroundColor: 'var(--color-paper-raised)', color: 'var(--color-text-soft)' }}>
        <span className="font-medium">Note:</span> Revenue trend, order status split, and units-sold figures are placeholder analytics until the backend tracks real orders. Product and category numbers are live from your catalog.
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