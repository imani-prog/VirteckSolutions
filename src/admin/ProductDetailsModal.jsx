import { useEffect, useMemo } from 'react'
import InnerImageZoom from 'react-inner-image-zoom'
import 'react-inner-image-zoom/lib/styles.min.css'
import { BarChart3, CalendarDays, CheckCircle2, Package, Tag, TrendingUp, X } from 'lucide-react'
import { formatKes } from '../config'
import { getOrders } from './adminStore'
import { getFallbackStock, getStockStatus } from './stock'
import {
  formatProductTimestamp,
  getProductCategoryName,
  getProductStatus,
  PRODUCT_STATUS_LABELS,
} from './productHelpers'

const COMPLETED_STATUSES = new Set(['Delivered', 'Confirmed', 'Processing', 'Shipped'])

function Metric({ icon: Icon, label, value, detail }) {
  return (
    <div className="rounded-lg border border-gray-200 bg-gray-50/70 p-3">
      <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wide text-gray-500">
        <Icon className="h-3.5 w-3.5 text-orange-600" />
        {label}
      </div>
      <p className="mt-1 text-base font-semibold text-gray-800">{value}</p>
      {detail && <p className="mt-0.5 text-[11px] text-gray-500">{detail}</p>}
    </div>
  )
}

export default function ProductDetailsModal({ product, categories, onClose, onEdit }) {
  const categoryName = getProductCategoryName(product, categories)
  const image = product.image || product.images?.[0] || product.thumbnail
  const stock = getFallbackStock(product)
  const specifications = Object.entries(product.fullSpecs || {})
  const displayedSpecs = specifications.length
    ? specifications
    : (product.specs || []).map((spec) => ['Specification', spec])
  const sales = useMemo(() => {
    const orders = getOrders().filter((order) => order.productId === product.id)
    const completed = orders.filter((order) => COMPLETED_STATUSES.has(order.status))
    const revenue = completed.reduce((sum, order) => sum + (Number(order.amount) || 0), 0)
    return {
      orders,
      completed,
      revenue,
      average: completed.length ? revenue / completed.length : 0,
      sellThrough: stock + completed.length ? (completed.length / (stock + completed.length)) * 100 : 0,
    }
  }, [product.id, stock])

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  return (
    <div className="fixed inset-0 z-100 flex items-center justify-center bg-black/60 p-3 backdrop-blur-sm sm:p-6" role="dialog" aria-modal="true" aria-label={`Details for ${product.name}`}>
      <div className="flex max-h-[95vh] w-full max-w-6xl flex-col overflow-hidden rounded-xl bg-white shadow-2xl">
        <header className="flex shrink-0 items-center justify-between border-b border-gray-200 px-4 py-3 sm:px-6">
          <div className="min-w-0">
            <p className="text-[11px] font-medium uppercase tracking-wide text-gray-500">Product performance</p>
            <h2 className="truncate text-base font-semibold text-gray-800 sm:text-lg">{product.name}</h2>
            <p className="text-xs text-gray-500">{product.brand || '—'} · {categoryName}</p>
          </div>
          <button type="button" onClick={onClose} className="rounded-md p-1.5 text-gray-500 hover:bg-gray-100" aria-label="Close details"><X className="h-5 w-5" /></button>
        </header>

        <div className="grid min-h-0 overflow-y-auto lg:grid-cols-[minmax(0,1fr)_minmax(390px,1fr)]">
          <div className="border-b border-gray-200 p-4 sm:p-6 lg:border-b-0 lg:border-r">
            <div className="flex min-h-[300px] items-center justify-center overflow-hidden rounded-lg border border-gray-200 bg-gray-50 p-3 sm:min-h-[430px]">
              {image ? (
                <InnerImageZoom src={image} zoomSrc={image} alt={product.name} hideHint={false} hasSpacer className="max-h-full max-w-full" />
              ) : <Package className="h-24 w-24 text-gray-300" />}
            </div>
            <p className="mt-2 text-center text-[11px] text-gray-400">Hover over the image to zoom and inspect product details.</p>
            <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
              <Metric icon={Package} label="Current stock" value={stock} detail={getStockStatus(stock) === 'out' ? 'Out of stock' : `${getStockStatus(stock)} stock`} />
              <Metric icon={TrendingUp} label="Units sold" value={sales.completed.length} detail={`${sales.orders.length} total orders`} />
              <Metric icon={BarChart3} label="Revenue" value={formatKes(sales.revenue)} detail="Completed orders" />
              <Metric icon={CheckCircle2} label="Sell-through" value={`${sales.sellThrough.toFixed(1)}%`} detail="Sold vs available" />
            </div>
          </div>

          <div className="space-y-5 p-4 sm:p-6">
            <section>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-2xl font-bold text-orange-600">{formatKes(product.price)}</span>
                {product.oldPrice && <span className="text-sm text-gray-500 line-through">{formatKes(product.oldPrice)}</span>}
                {product.badge && <span className="rounded-full bg-orange-50 px-2 py-0.5 text-xs font-medium text-orange-700">{product.badge}</span>}
                <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-700">{PRODUCT_STATUS_LABELS[getProductStatus(product)]}</span>
              </div>
              <p className="mt-1 text-xs text-gray-500">Catalog price · {sales.completed.length ? `Average completed sale ${formatKes(sales.average)}` : 'No completed sales yet'}</p>
            </section>

            <section>
              <h3 className="text-xs font-semibold uppercase tracking-wide text-gray-500">Product health</h3>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <Metric icon={Tag} label="Price position" value={product.oldPrice && product.price < product.oldPrice ? 'Discounted' : 'Standard'} detail={product.oldPrice ? `${formatKes(product.oldPrice)} previous price` : 'No previous price'} />
                <Metric icon={CalendarDays} label="Order activity" value={sales.orders.length ? `${sales.orders.length} orders` : 'No orders'} detail={sales.orders.length ? `Latest ${sales.orders.at(-1).date}` : 'Awaiting first sale'} />
              </div>
            </section>

            {product.specs?.length > 0 && <section><h3 className="text-xs font-semibold uppercase tracking-wide text-gray-500">Highlights</h3><ul className="mt-2 grid gap-1.5 text-sm text-gray-700 sm:grid-cols-2">{product.specs.map((spec) => <li key={spec} className="rounded-md bg-gray-50 px-2.5 py-1.5">{spec}</li>)}</ul></section>}

            <section>
              <h3 className="text-xs font-semibold uppercase tracking-wide text-gray-500">Full specifications</h3>
              {displayedSpecs.length ? <dl className="mt-2 divide-y divide-gray-100 border-y border-gray-100">{displayedSpecs.map(([label, value], index) => <div key={`${label}-${index}`} className="grid grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] gap-3 py-2 text-xs"><dt className="font-medium text-gray-500">{label}</dt><dd className="text-gray-700">{value}</dd></div>)}</dl> : <p className="mt-2 text-sm text-gray-500">No specifications added.</p>}
            </section>

            <section className="grid gap-1 border-t border-gray-100 pt-3 text-[11px] text-gray-500 sm:grid-cols-3">
              <p>Added: {formatProductTimestamp(product, 'createdAt')}</p>
              <p>Updated: {formatProductTimestamp(product)}</p>
              <p>Stock updated: {formatProductTimestamp(product, 'stockUpdatedAt')}</p>
            </section>

            <div className="flex gap-2 border-t border-gray-100 pt-4">
              {onEdit && <button type="button" onClick={() => onEdit(product)} className="flex-1 rounded-md bg-orange-600 px-4 py-2 text-sm font-medium text-white hover:bg-orange-700">Edit product</button>}
              <button type="button" onClick={onClose} className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700">Close</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
