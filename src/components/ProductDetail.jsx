// src/components/ProductDetail.jsx
import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, ChevronDown, ShieldCheck } from 'lucide-react'
import { products } from '../data/products'
import { categoryIcon, WhatsAppIcon } from './Icons'
import { formatKes, productOrderMessage, waLink } from '../config'

export default function ProductDetail() {
  const { id } = useParams()
  const product = products.find((p) => p.id === id)
  const [specsOpen, setSpecsOpen] = useState(false)

  if (!product) {
    return (
      <div className="mx-auto max-w-2xl px-6 py-20 text-center">
        <p style={{ color: 'var(--color-text-soft)' }}>We couldn't find that product.</p>
        <Link to="/shop" className="mt-4 inline-block text-sm font-medium" style={{ color: 'var(--color-signal)' }}>
          Back to shop
        </Link>
      </div>
    )
  }

  const Icon = categoryIcon[categoryToIcon(product.category)]
  const fullSpecEntries = product.fullSpecs
    ? Object.entries(product.fullSpecs)
    : product.specs.map((s) => [null, s]) // fallback: plain list, no labels

  return (
    <div className="mx-auto max-w-5xl px-5 py-10">
      <Link
        to="/shop"
        className="mb-6 inline-flex items-center gap-1.5 text-sm"
        style={{ color: 'var(--color-text-soft)' }}
      >
        <ArrowLeft className="h-4 w-4" />
        Back to shop
      </Link>

      <div className="grid gap-10 md:grid-cols-2">
        {/* Image */}
        <div
          className="flex aspect-square items-center justify-center overflow-hidden rounded-xl border"
          style={{
            borderColor: 'var(--color-line-soft)',
            backgroundColor: 'var(--color-paper)',
            backgroundImage: product.image ? 'none' : 'radial-gradient(var(--color-line-soft) 1px, transparent 1px)',
            backgroundSize: '14px 14px',
          }}
        >
          {product.image ? (
            <img src={product.image} alt={product.name} className="h-full w-full object-cover" />
          ) : (
            <Icon className="h-24 w-24" style={{ color: 'var(--color-text)', opacity: 0.6 }} />
          )}
        </div>

        {/* Details */}
        <div className="flex flex-col">
          <p className="spec-tag">{product.brand}</p>
          <h1 className="mt-1 font-display text-2xl font-semibold" style={{ color: 'var(--color-text)' }}>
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
            <span className="font-display text-2xl font-semibold" style={{ color: 'var(--color-text)' }}>
              {formatKes(product.price)}
            </span>
            {product.oldPrice && (
              <span className="text-sm line-through" style={{ color: 'var(--color-text-soft)' }}>
                {formatKes(product.oldPrice)}
              </span>
            )}
          </div>

          {/* Highlight specs (always visible) */}
          <ul className="mt-5 space-y-1.5 border-t pt-4" style={{ borderColor: 'var(--color-line-soft)' }}>
            {product.specs.map((spec) => (
              <li key={spec} className="flex items-center gap-2 text-sm" style={{ color: 'var(--color-text-soft)' }}>
                <ShieldCheck className="h-3.5 w-3.5 shrink-0" style={{ color: 'var(--color-signal)' }} />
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

          {/* Expandable full specifications */}
          <div className="mt-8 border-t" style={{ borderColor: 'var(--color-line-soft)' }}>
            <button
              onClick={() => setSpecsOpen((v) => !v)}
              aria-expanded={specsOpen}
              className="flex w-full items-center justify-between py-4 text-left text-sm font-medium"
              style={{ color: 'var(--color-text)' }}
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
                    className="flex justify-between gap-4 border-t py-2.5 text-sm"
                    style={{ borderColor: 'var(--color-line-soft)' }}
                  >
                    {label ? (
                      <>
                        <dt style={{ color: 'var(--color-text-soft)' }}>{label}</dt>
                        <dd className="text-right" style={{ color: 'var(--color-text)' }}>{value}</dd>
                      </>
                    ) : (
                      <dd style={{ color: 'var(--color-text)' }}>{value}</dd>
                    )}
                  </div>
                ))}
              </dl>
            )}
          </div>
        </div>
      </div>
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