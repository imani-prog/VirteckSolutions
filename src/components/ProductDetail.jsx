// src/components/ProductDetail.jsx
import { useEffect, useState } from 'react'
import { useParams, Link, useLocation } from 'react-router-dom'
import {
  ArrowLeft,
  Battery,
  Bluetooth,
  Camera,
  ChevronDown,
  Cpu,
  Gauge,
  HardDrive,
  Laptop,
  Monitor,
  Mouse,
  Plug,
  Ruler,
  Settings,
  ShieldCheck,
  Smartphone,
  Truck,
  Heart,
  Star,
  Usb,
  Volume2,
  Wifi,
} from 'lucide-react'
import { isPublicProduct } from '../data/products'
import { getProducts } from '../admin/adminStore'
import { categoryIcon, WhatsAppIcon } from './Icons'
import { formatKes, productOrderMessage, waLink } from '../config'
import ProductCard from './ProductCard'
import { PERSONALIZATION_KEYS, readLocalStorage, writeLocalStorage } from '../utils/personalization'
import { useCart } from '../store/CartContext'
import { getCustomerSession } from '../store/customerStore'
import { getProductReviews, saveProductReview } from '../store/engagementStore'

export default function ProductDetail() {
  const { id } = useParams()
  const location = useLocation()
  const customerPortal = location.pathname.startsWith('/customer/')
  const shopPath = location.pathname.startsWith('/customer/catalog') ? '/customer/catalog' : customerPortal ? '/customer/home' : '/shop'
  const products = getProducts()
  const product = products.find((item) => item.id === id && isPublicProduct(item))
  const [specsOpen, setSpecsOpen] = useState(false)
  const [favoriteIds, setFavoriteIds] = useState(() => readLocalStorage(PERSONALIZATION_KEYS.favoriteProducts, []))
  const [reviews, setReviews] = useState(() => getProductReviews(id))
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' })
  const [reviewMessage, setReviewMessage] = useState('')
  const customer = getCustomerSession()
  const { addToCart } = useCart()

  useEffect(() => {
    if (!product) return
    const viewedIds = readLocalStorage(PERSONALIZATION_KEYS.viewedProducts, [])
    writeLocalStorage(
      PERSONALIZATION_KEYS.viewedProducts,
      [product.id, ...viewedIds.filter((viewedId) => viewedId !== product.id)].slice(0, 8),
    )
  }, [product])

  const toggleFavorite = () => {
    setFavoriteIds((current) => {
      const next = current.includes(product.id)
        ? current.filter((favoriteId) => favoriteId !== product.id)
        : [...current, product.id]
      writeLocalStorage(PERSONALIZATION_KEYS.favoriteProducts, next)
      return next
    })
  }

  if (!product) {
    return (
      <div className="mx-auto max-w-2xl px-6 py-20 text-center">
        <p style={{ color: 'var(--color-text-soft)' }}>We couldn't find that product.</p>
        <Link to="/shop" className="mt-4 inline-block text-sm font-semibold accent-text transition-colors accent-hover-text">
          Back to shop
        </Link>
      </div>
    )
  }

  const Icon = categoryIcon[categoryToIcon(product.category)]
  const fullSpecEntries = product.fullSpecs
    ? Object.entries(product.fullSpecs)
    : product.specs.map((s) => [null, s])
  const warranty = product.fullSpecs?.Warranty || 'Warranty details available on request'
  const condition = product.fullSpecs?.Condition || 'Quality checked'
  const relatedProducts = products
    .filter((item) => item.id !== product.id && item.category === product.category)
    .slice(0, 4)
  const averageRating = reviews.length ? reviews.reduce((total, review) => total + review.rating, 0) / reviews.length : 0
  const submitReview = (event) => {
    event.preventDefault()
    if (!customer) {
      setReviewMessage('Sign in to share a review.')
      return
    }
    if (!reviewForm.comment.trim()) {
      setReviewMessage('Add a short comment before submitting.')
      return
    }
    const review = saveProductReview({ productId: product.id, ...reviewForm, customer })
    setReviews((current) => [review, ...current.filter((item) => item.customerId !== customer.id)])
    setReviewForm({ rating: 5, comment: '' })
    setReviewMessage('Your review has been saved.')
  }

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-5 sm:py-10">
      <Link
        to={shopPath}
        className="mb-5 inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold transition-colors accent-hover-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-signal)] sm:mb-6"
        
      >
        <ArrowLeft className="h-4 w-4" />
        Back to shop
      </Link>

      <div className="grid gap-7 md:gap-10 md:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
        {/* Image */}
        <div
          className="flex aspect-square items-center justify-center overflow-hidden rounded-tr-3xl rounded-bl-3xl border border-gray-300 sm:aspect-4/3 sm:rounded-tr-4xl sm:rounded-bl-4xl"
          style={{
            
            backgroundImage: product.image ? 'none' : 'radial-gradient(var(--color-line-soft) 1px, transparent 1px)',
            backgroundSize: '14px 14px',
          }}
        >
          {product.image ? (
            <img src={product.image} alt={product.name} className="h-full w-full object-contain p-3 sm:p-4" />
          ) : (
            <Icon className="h-24 w-24" style={{ color: 'var(--color-text)', opacity: 0.6 }} />
          )}
        </div>

        {/* Details */}
        <div className="flex flex-col">
          <p className="">{product.brand}</p>
          <h1 className="mt-1 break-words text-2xl font-semibold sm:text-3xl" >
            {product.name}
          </h1>

          {product.badge && (
            <span
              className="mt-3 inline-block w-fit rounded-full px-2.5 py-1 text-xs font-medium text-white"
              style={{ backgroundColor: product.badge === 'Deal' ? 'var(--color-ember)' : 'var(--color-signal)' }}
            >
              {product.badge}
            </span>
          )}

          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-2xl accent-text font-bold">
              {formatKes(product.price)}
            </span>
            {product.oldPrice && (
              <span className="text-sm line-through text-gray-600">
                {formatKes(product.oldPrice)}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={toggleFavorite}
            aria-pressed={favoriteIds.includes(product.id)}
            className="mt-3 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-md border px-3 py-2 text-sm font-semibold transition-colors accent-hover-border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-signal)] sm:w-fit"
            style={{ borderColor: favoriteIds.includes(product.id) ? 'var(--color-signal)' : 'var(--color-line-soft)', color: favoriteIds.includes(product.id) ? 'var(--color-signal)' : 'var(--color-text)' }}
          >
            <Heart className="h-4 w-4" fill={favoriteIds.includes(product.id) ? 'currentColor' : 'none'} />
            {favoriteIds.includes(product.id) ? 'Saved to favorites' : 'Save to favorites'}
          </button>

          {/* Highlight specs (always visible) */}
          <ul className="mt-5 space-y-2 border-t pt-4 border-gray-300">
            {product.specs.map((spec) => (
              <li key={spec} className="flex items-start gap-2 text-sm leading-5" >
                {(() => {
                  const SpecIcon = getSpecIcon(spec)
                  return <SpecIcon className="h-3.5 w-3.5 accent-text shrink-0" />
                })()}
                {spec}
              </li>
            ))}
          </ul>

          <a
            href={waLink(productOrderMessage(product))}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 inline-flex min-h-12 items-center justify-center gap-2 rounded-full py-3 text-sm font-medium text-white transition-transform hover:scale-[1.01] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-signal)] focus-visible:ring-offset-2"
            style={{ backgroundColor: 'var(--color-order)' }}
          >
            <WhatsAppIcon className="h-4 w-4" />
            Order on WhatsApp
          </a>
          <button type="button" onClick={() => addToCart(product)} className="mt-3 inline-flex min-h-12 items-center justify-center rounded-full border border-gray-300 py-3 text-sm font-medium accent-hover-border accent-hover-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-signal)]">
            Add to cart
          </button>

          <div className="mt-5 grid gap-2 border-gray-300 py-4 sm:grid-cols-3 sm:gap-3">
            <div className="flex items-start gap-2 text-xs">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 accent-text" />
              <span><strong className="block text-sm">{condition}</strong>Product condition</span>
            </div>
            <div className="flex items-start gap-2 text-xs">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 accent-text" />
              <span><strong className="block text-sm">{warranty}</strong>Warranty coverage</span>
            </div>
            <div className="flex items-start gap-2 text-xs">
              <Truck className="mt-0.5 h-4 w-4 shrink-0 accent-text" />
              <span><strong className="block text-sm">Countrywide</strong>Delivery available</span>
            </div>
          </div>

          {/* Expandable full specifications */}
          <div className="mt-8 border-t border-gray-300">
            <button
              onClick={() => setSpecsOpen((v) => !v)}
              aria-expanded={specsOpen}
              className="flex w-full items-center justify-between py-4 text-left text-sm font-medium"
              
            >
              Full specifications
              <ChevronDown
                className="h-4 w-4 transition-transform"
                style={{ transform: specsOpen ? 'rotate(180deg)' : 'rotate(0deg)' }}
              />
            </button>

            {specsOpen && (
              <dl className="pb-5">
                {fullSpecEntries.map(([label, value], i) => (
                  <div
                    key={label ?? i}
                    className="flex justify-between gap-4 border-t border-gray-300 py-2.5 text-sm"
                    
                  >
                    {label ? (
                      <>
                        <dt className="flex items-center gap-2 text-gray-800">
                          {(() => {
                            const SpecIcon = getSpecIcon(label)
                            return <SpecIcon className="h-3.5 w-3.5 shrink-0 accent-text" />
                          })()}
                          {label}
                        </dt>
                        <dd className="text-right font-medium" >{value}</dd>
                      </>
                    ) : (
                      <dd className="flex items-center gap-2">
                        {(() => {
                          const SpecIcon = getSpecIcon(value)
                          return <SpecIcon className="h-3.5 w-3.5 shrink-0 accent-text" />
                        })()}
                        {value}
                      </dd>
                    )}
                  </div>
                ))}
              </dl>
            )}
          </div>
        </div>
      </div>

      <section className="mt-10 border-t border-gray-300 pt-6 sm:mt-14 sm:pt-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div><p className="text-sm font-semibold uppercase tracking-wide accent-text">Customer feedback</p><h2 className="mt-1 text-2xl font-semibold">Reviews</h2></div>
          <div className="flex items-center gap-2 text-sm"><Star className="h-4 w-4 text-amber-500" fill="currentColor" /><strong>{averageRating ? averageRating.toFixed(1) : 'New'}</strong><span className="text-gray-500">({reviews.length})</span></div>
        </div>
        <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="space-y-3">{reviews.length ? reviews.map((review) => <article key={review.id} className="rounded-lg border border-gray-200 bg-white p-4"><div className="flex items-center justify-between gap-3"><p className="text-xs font-semibold">{review.customerName}</p><div className="flex">{[1, 2, 3, 4, 5].map((star) => <Star key={star} className={`h-3.5 w-3.5 ${star <= review.rating ? 'text-amber-500' : 'text-gray-300'}`} fill={star <= review.rating ? 'currentColor' : 'none'} />)}</div></div><p className="mt-2 text-xs leading-5 text-gray-600">{review.comment}</p></article>) : <div className="rounded-lg border border-dashed border-gray-300 p-8 text-center text-sm text-gray-500">Be the first to review this product.</div>}</div>
          <form onSubmit={submitReview} className="h-fit rounded-lg border border-gray-200 bg-white p-4 sm:p-5"><h3 className="text-sm font-semibold">{customer ? 'Share your experience' : 'Join the conversation'}</h3><div className="mt-4 flex gap-2">{[1, 2, 3, 4, 5].map((star) => <button type="button" key={star} onClick={() => setReviewForm({ ...reviewForm, rating: star })} aria-label={`${star} star${star > 1 ? 's' : ''}`} className="flex h-9 w-9 items-center justify-center rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-signal)]"><Star className={`h-5 w-5 ${star <= reviewForm.rating ? 'text-amber-500' : 'text-gray-300'}`} fill={star <= reviewForm.rating ? 'currentColor' : 'none'} /></button>)}</div><textarea value={reviewForm.comment} onChange={(event) => setReviewForm({ ...reviewForm, comment: event.target.value })} rows="4" placeholder="What did you think?" className="mt-3 w-full resize-none rounded-md border border-gray-300 px-3 py-2 text-xs outline-none accent-focus" />{reviewMessage && <p role="status" className="mt-2 text-[11px] text-gray-600">{reviewMessage}</p>}<button type="submit" className="mt-3 min-h-11 w-full rounded-md py-2.5 text-xs font-medium text-white accent-bg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-signal)]">{customer ? 'Submit review' : 'Sign in to review'}</button></form>
        </div>
      </section>

      {relatedProducts.length > 0 && (
        <section className="mt-14 border-t border-gray-300 pt-8">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-sm font-semibold uppercase tracking-wide accent-text">Keep browsing</p>
              <h2 className="mt-1 text-2xl font-semibold">You may also like</h2>
            </div>
            <Link to={`${shopPath}?category=${product.category}`} className="text-sm font-semibold accent-text accent-hover-text">
              View all
            </Link>
          </div>
          <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
            {relatedProducts.map((relatedProduct) => (
              <ProductCard
                key={relatedProduct.id}
                product={relatedProduct}
                isFavorite={favoriteIds.includes(relatedProduct.id)}
                onToggleFavorite={(relatedId) => {
                  setFavoriteIds((current) => {
                    const next = current.includes(relatedId)
                      ? current.filter((favoriteId) => favoriteId !== relatedId)
                      : [...current, relatedId]
                    writeLocalStorage(PERSONALIZATION_KEYS.favoriteProducts, next)
                    return next
                  })
                }}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}

function categoryToIcon(category) {
  const map = {
    laptops: 'laptop',
    smartphones: 'phone',
    audio: 'headphones',
    'tv-appliances': 'tv',
    accessories: 'accessory',
  }
  return map[category] ?? 'accessory'
}

function getSpecIcon(text = '') {
  const normalized = text.toLowerCase()

  if (/bluetooth/.test(normalized)) return Bluetooth
  if (/wi-fi|wifi|wireless|connectivity/.test(normalized)) return Wifi
  if (/battery|charging|mah|hours?/.test(normalized)) return Battery
  if (/camera|mp /.test(normalized)) return Camera
  if (/operating system|smart os|\bos\b/.test(normalized)) return Settings
  if (/display|screen|retina|amoled|qled|uhd|fhd|hz/.test(normalized)) return Monitor
  if (/ram|memory/.test(normalized)) return Gauge
  if (/storage|ssd|nvme|capacity|gb|tb/.test(normalized)) return HardDrive
  if (/processor|chip|cpu|graphics|gpu/.test(normalized)) return Cpu
  if (/usb|port|hdmi|optical|audio jack|3\.5mm/.test(normalized)) return Usb
  if (/power|output|input|fast charge/.test(normalized)) return Plug
  if (/audio|sound|speaker|dolby|driver|music/.test(normalized)) return Volume2
  if (/dimensions|weight|size/.test(normalized)) return Ruler
  if (/laptop|macbook|notebook/.test(normalized)) return Laptop
  if (/phone|iphone|smartphone|android/.test(normalized)) return Smartphone
  if (/mouse|ergonomic/.test(normalized)) return Mouse

  return ShieldCheck
}