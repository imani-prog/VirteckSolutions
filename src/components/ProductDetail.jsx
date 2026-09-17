// src/components/ProductDetail.jsx
import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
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
  Usb,
  Volume2,
  Wifi,
} from 'lucide-react'
import { products } from '../data/products'
import { categoryIcon, WhatsAppIcon } from './Icons'
import { formatKes, productOrderMessage, waLink } from '../config'
import ProductCard from './ProductCard'

export default function ProductDetail() {
  const { id } = useParams()
  const product = products.find((p) => p.id === id)
  const [specsOpen, setSpecsOpen] = useState(false)

  if (!product) {
    return (
      <div className="mx-auto max-w-2xl px-6 py-20 text-center">
        <p style={{ color: 'var(--color-text-soft)' }}>We couldn't find that product.</p>
        <Link to="/shop" className="mt-4 inline-block text-sm font-semibold text-signal transition-colors hover:text-orange-500">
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

  return (
    <div className="mx-auto max-w-7xl px-5 py-10">
      <Link
        to="/shop"
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-semibold transition-colors hover:text-orange-500"
        
      >
        <ArrowLeft className="h-4 w-4" />
        Back to shop
      </Link>

      <div className="grid gap-10 md:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
        {/* Image */}
        <div
          className="flex aspect-4/3 items-center justify-center overflow-hidden rounded-tr-4xl rounded-bl-4xl border border-gray-300"
          style={{
            
            backgroundImage: product.image ? 'none' : 'radial-gradient(var(--color-line-soft) 1px, transparent 1px)',
            backgroundSize: '14px 14px',
          }}
        >
          {product.image ? (
            <img src={product.image} alt={product.name} className="h-full w-full object-contain p-4" />
          ) : (
            <Icon className="h-24 w-24" style={{ color: 'var(--color-text)', opacity: 0.6 }} />
          )}
        </div>

        {/* Details */}
        <div className="flex flex-col">
          <p className="">{product.brand}</p>
          <h1 className="mt-1 font-display text-2xl font-semibold" >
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
            <span className="font-display text-2xl text-orange-600 font-bold">
              {formatKes(product.price)}
            </span>
            {product.oldPrice && (
              <span className="text-sm line-through text-gray-600">
                {formatKes(product.oldPrice)}
              </span>
            )}
          </div>

          {/* Highlight specs (always visible) */}
          <ul className="mt-5 space-y-1.5 border-t pt-4 border-gray-300">
            {product.specs.map((spec) => (
              <li key={spec} className="flex items-center gap-2 text-sm" >
                {(() => {
                  const SpecIcon = getSpecIcon(spec)
                  return <SpecIcon className="h-3.5 w-3.5 text-orange-600 shrink-0" />
                })()}
                {spec}
              </li>
            ))}
          </ul>

          <a
            href={waLink(productOrderMessage(product))}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 inline-flex items-center justify-center gap-2 rounded-full py-3 text-sm font-medium text-white transition-transform hover:scale-[1.01]"
            style={{ backgroundColor: 'var(--color-order)' }}
          >
            <WhatsAppIcon className="h-4 w-4" />
            Order on WhatsApp
          </a>

          <div className="mt-5 grid gap-2 border-y border-gray-300 py-4 sm:grid-cols-3 sm:gap-3">
            <div className="flex items-start gap-2 text-xs">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-orange-600" />
              <span><strong className="block text-sm">{condition}</strong>Product condition</span>
            </div>
            <div className="flex items-start gap-2 text-xs">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-orange-600" />
              <span><strong className="block text-sm">{warranty}</strong>Warranty coverage</span>
            </div>
            <div className="flex items-start gap-2 text-xs">
              <Truck className="mt-0.5 h-4 w-4 shrink-0 text-orange-600" />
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
                            return <SpecIcon className="h-3.5 w-3.5 shrink-0 text-orange-600" />
                          })()}
                          {label}
                        </dt>
                        <dd className="text-right font-medium" >{value}</dd>
                      </>
                    ) : (
                      <dd className="flex items-center gap-2">
                        {(() => {
                          const SpecIcon = getSpecIcon(value)
                          return <SpecIcon className="h-3.5 w-3.5 shrink-0 text-orange-600" />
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

      {relatedProducts.length > 0 && (
        <section className="mt-14 border-t border-gray-300 pt-8">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-sm font-semibold uppercase tracking-wide text-orange-600">Keep browsing</p>
              <h2 className="mt-1 font-display text-2xl font-semibold">You may also like</h2>
            </div>
            <Link to={`/shop?category=${product.category}`} className="text-sm font-semibold text-orange-600 hover:text-orange-700">
              View all
            </Link>
          </div>
          <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
            {relatedProducts.map((relatedProduct) => (
              <ProductCard key={relatedProduct.id} product={relatedProduct} />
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