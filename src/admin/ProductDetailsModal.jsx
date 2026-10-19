import { Link, useNavigate, useParams } from 'react-router-dom'
import { useState } from 'react'
import InnerImageZoom from 'react-inner-image-zoom'
import 'react-inner-image-zoom/lib/styles.min.css'
import { ArrowLeft, BarChart3, CalendarDays, CheckCircle2, Edit, Package, Tag, TrendingUp } from 'lucide-react'
import { formatKes } from '../config'
import { getCategories, getOrders, getProducts } from './adminStore'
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
    <div className="border border-gray-200 rounded-lg p-3">
      <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wide text-gray-500">
        <Icon className="h-3.5 w-3.5 text-orange-600" />
        {label}
      </div>
      <p className="mt-1 text-base font-semibold text-gray-800">{value}</p>
      {detail && <p className="mt-0.5 text-[11px] text-gray-500">{detail}</p>}
    </div>
  )
}

export default function ProductDetailsPage() {
  const { productId } = useParams()
  const navigate = useNavigate()
  const [selectedImageIndex, setSelectedImageIndex] = useState(0)
  const products = getProducts()
  const categories = getCategories()
  const product = products.find((item) => item.id === productId)

  if (!product) {
    return (
      <main className="w-full flex-1 px-4 py-8 sm:px-6">
        <Link to="/admin/products" className="inline-flex items-center gap-2 text-sm text-gray-600 hover:text-orange-600">
          <ArrowLeft className="h-4 w-4" /> Back to products
        </Link>
        <div className="mt-8 rounded-xl border border-gray-200 bg-white p-8 text-center">
          <h1 className="text-lg font-semibold text-gray-800">Product not found</h1>
          <p className="mt-2 text-sm text-gray-500">This product may have been removed or is no longer available.</p>
        </div>
      </main>
    )
  }

  const categoryName = getProductCategoryName(product, categories)
  const image = product.image || product.images?.[0] || product.thumbnail
  const productImages = (product.images?.length ? product.images : [image]).filter(Boolean)
  const galleryImages = productImages.length
    ? Array.from({ length: Math.max(5, productImages.length) }, (_, index) => productImages[index % productImages.length])
    : []
  const activeImage = galleryImages[selectedImageIndex] || galleryImages[0]
  const stock = getFallbackStock(product)
  const specifications = Object.entries(product.fullSpecs || {})
  const displayedSpecs = specifications.length
    ? specifications
    : (product.specs || []).map((spec) => ['Specification', spec])
  const orders = getOrders().filter((order) => order.productId === product.id)
  const completed = orders.filter((order) => COMPLETED_STATUSES.has(order.status))
  const revenue = completed.reduce((sum, order) => sum + (Number(order.amount) || 0), 0)
  const average = completed.length ? revenue / completed.length : 0
  const sellThrough = stock + completed.length ? (completed.length / (stock + completed.length)) * 100 : 0
  const inventoryValue = stock * Number(product.price || 0)
  const discountAmount = product.oldPrice && product.oldPrice > product.price ? product.oldPrice - product.price : 0
  const discountPercent = product.oldPrice && product.oldPrice > product.price
    ? Math.round((discountAmount / product.oldPrice) * 100)
    : 0
  const orderStatusCounts = orders.reduce((counts, order) => {
    counts[order.status] = (counts[order.status] || 0) + 1
    return counts
  }, {})

  return (
    <main className="-mx-4 w-[calc(100%+2rem)] flex-1 px-4 py-5 sm:-mx-6 sm:w-[calc(100%+3rem)] sm:px-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <Link to="/admin/products" className="inline-flex items-center gap-2 text-sm text-gray-600 hover:text-orange-600">
          <ArrowLeft className="h-4 w-4" /> Back to products
        </Link>
        <button type="button" onClick={() => navigate(`/admin/products/${product.id}/edit`)} className="inline-flex items-center gap-2 rounded-md bg-orange-600 px-3 py-2 text-sm font-medium text-white hover:bg-orange-700">
          <Edit className="h-4 w-4" /> Edit product
        </button>
      </div>
      <div className="mb-5">
        <p className="text-xs font-medium  tracking-wide text-gray-500">Product performance</p>
        <h1 className="mt-1 text-2xl font-semibold text-gray-800">{product.name}</h1>
        <p className="mt-1 text-sm text-gray-500">{product.brand || '—'} · {categoryName}</p>
      </div>
      <div className="min-h-[calc(100vh-11rem)] overflow-hidden border  border-gray-200 bg-white rounded-lg">
        <div className="grid min-h-[calc(100vh-11rem)] lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          <div className="flex flex-col border-b border-gray-200 p-4 sm:p-6 lg:border-b-0 lg:border-r lg:p-6">
            <div className="flex h-88 items-center justify-center overflow-hidden border border-gray-200 rounded-lg p-4 sm:h-104 lg:h-[min(65vh,36rem)]">
              {activeImage ? (
                <InnerImageZoom src={activeImage} zoomSrc={activeImage} alt={product.name} hideHint={false} hasSpacer className="max-h-full max-w-full" />
              ) : <Package className="h-24 w-24 text-gray-300" />}
            </div>
            <div className="mt-4 grid grid-cols-5 gap-2">
              {galleryImages.map((galleryImage, index) => (
                <button
                  key={`${galleryImage}-${index}`}
                  type="button"
                  onClick={() => setSelectedImageIndex(index)}
                  className={`flex h-16 items-center justify-center overflow-hidden rounded-lg border p-1 transition-colors sm:h-20 ${
                    index === selectedImageIndex
                      ? 'border-orange-500 ring-1 ring-orange-500'
                      : 'border-gray-200 hover:border-orange-300'
                  }`}
                  aria-label={`View ${product.name} image ${index + 1}`}
                >
                  <img src={galleryImage} alt="" className="h-full w-full object-contain" />
                </button>
              ))}
            </div>
            <p className="mt-2 text-center text-[11px] text-gray-400">Select an image, then hover over the main view to zoom.</p>
          </div>

          <div className="space-y-6 p-4 sm:p-6 lg:p-8">
            <section>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-2xl font-bold text-orange-600">{formatKes(product.price)}</span>
                {product.oldPrice && <span className="text-sm text-gray-500 line-through">{formatKes(product.oldPrice)}</span>}
                {product.badge && <span className="rounded-full  px-2 py-0.5 text-xs font-medium text-orange-700">{product.badge}</span>}
                <span className="rounded-full  px-2 py-0.5 text-xs font-medium text-gray-700">{PRODUCT_STATUS_LABELS[getProductStatus(product)]}</span>
              </div>
              <p className="mt-1 text-xs text-gray-500">Catalog price · {completed.length ? `Average completed sale ${formatKes(average)}` : 'No completed sales yet'}</p>
            </section>

            <section>
              <h3 className="text-xs font-semibold tracking-wide">Sales and inventory performance</h3>
              <div className="mt-2 grid grid-cols-2 gap-2 xl:grid-cols-4">
                <Metric icon={Package} label="Current stock" value={stock} detail={getStockStatus(stock) === 'out' ? 'Out of stock' : `${getStockStatus(stock)} stock`} />
                <Metric icon={TrendingUp} label="Units sold" value={completed.length} detail={`${orders.length} total orders`} />
                <Metric icon={BarChart3} label="Revenue" value={formatKes(revenue)} detail="Completed orders" />
                <Metric icon={CheckCircle2} label="Sell-through" value={`${sellThrough.toFixed(1)}%`} detail="Sold vs available" />
              </div>
            </section>

            <section>
              <h3 className="text-xs font-semibold tracking-wide">Product health</h3>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <Metric icon={Tag} label="Price position" value={product.oldPrice && product.price < product.oldPrice ? 'Discounted' : 'Standard'} detail={product.oldPrice ? `${formatKes(product.oldPrice)} previous price` : 'No previous price'} />
                <Metric icon={CalendarDays} label="Order activity" value={orders.length ? `${orders.length} orders` : 'No orders'} detail={orders.length ? `Latest ${orders.at(-1).date}` : 'Awaiting first sale'} />
              </div>
            </section>

            <section>
              <h3 className="text-xs font-semibold tracking-wide">Commercial snapshot</h3>
              <div className="mt-2 grid gap-2 sm:grid-cols-3">
                <div className="border border-gray-200 p-3 rounded-lg">
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-gray-500">Inventory value</p>
                  <p className="mt-1 text-sm font-semibold text-gray-800">{formatKes(inventoryValue)}</p>
                  <p className="mt-0.5 text-[11px] text-gray-500">{stock} units at catalog price</p>
                </div>
                <div className="border border-gray-200 rounded-lg p-3">
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-gray-500">Potential revenue</p>
                  <p className="mt-1 text-sm font-semibold text-gray-800">{formatKes(inventoryValue + revenue)}</p>
                  <p className="mt-0.5 text-[11px] text-gray-500">Stock value plus sales</p>
                </div>
                <div className="border border-gray-200 rounded-lg p-3">
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-gray-500">Customer savings</p>
                  <p className="mt-1 text-sm font-semibold text-gray-800">{discountAmount ? formatKes(discountAmount) : '—'}</p>
                  <p className="mt-0.5 text-[11px] text-gray-500">{discountPercent ? `${discountPercent}% below previous price` : 'No active discount'}</p>
                </div>
              </div>
            </section>

            {orders.length > 0 && (
              <section>
                <h3 className="text-xs font-semibold tracking-wide">Order pipeline</h3>
                <div className="mt-2 flex flex-wrap gap-2">
                  {Object.entries(orderStatusCounts).map(([status, count]) => (
                    <span key={status} className="border border-gray-200 px-2.5 py-1.5 text-xs text-gray-600">
                      <strong className="text-gray-800">{count}</strong> {status}
                    </span>
                  ))}
                </div>
              </section>
            )}

            {product.specs?.length > 0 && <section><h3 className="text-xs font-semibold tracking-wide">Highlights</h3><ul className="mt-2 grid gap-1.5 text-sm text-gray-700 sm:grid-cols-2">{product.specs.map((spec) => <li key={spec} className="rounded-md bg-gray-50 px-2.5 py-1.5">{spec}</li>)}</ul></section>}

            <section>
              <h3 className="text-xs font-semibold tracking-wide">Full specifications</h3>
              {displayedSpecs.length ? <dl className="mt-2 divide-y divide-gray-100 border-y border-gray-100 rounded-lg">{displayedSpecs.map(([label, value], index) => <div key={`${label}-${index}`} className="grid grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] gap-3 py-2 text-xs"><dt className="font-medium text-gray-500">{label}</dt><dd className="text-gray-700">{value}</dd></div>)}</dl> : <p className="mt-2 text-sm text-gray-500">No specifications added.</p>}
            </section>

            <section className="grid gap-1 border-t border-gray-100 pt-3 text-[11px] text-gray-500 sm:grid-cols-3">
              <p>Added: {formatProductTimestamp(product, 'createdAt')}</p>
              <p>Updated: {formatProductTimestamp(product)}</p>
              <p>Stock updated: {formatProductTimestamp(product, 'stockUpdatedAt')}</p>
            </section>

          </div>
        </div>
      </div>
    </main>
  )
}
