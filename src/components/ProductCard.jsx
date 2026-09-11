import { ArrowIcon, WhatsAppIcon } from './Icons'
import { formatKes, productOrderMessage, waLink } from '../config'
import { Link } from 'react-router-dom'

export default function ProductCard({ product }) {
  return (
    <div className="flex flex-col overflow-hidden rounded-lg border border-gray-300">
      <div
        className="relative flex h-40 items-center justify-center border-b"
        style={{
          borderColor: 'var(--color-line-soft)',
          backgroundSize: '15px 15px',
        }}
      >
        {product.badge && (
          <span
            className="absolute left-3 top-3 rounded-full px-2.5 py-1 text-[0.65rem] font-medium text-white"
            style={{ backgroundColor: 'var(--color-ember)' }}
          >
            {product.badge}
          </span>
        )}
        {product.image ? (
          <img src={product.image} alt={product.name} className="h-full w-full object-contain p-2" />
        ) : (
          <div className="flex h-full w-full items-center justify-center p-2">
            <p className="text-xs text-gray-500">No image available</p>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-2 p-3">
        <div>
          <p className="text-xs font-medium text-gray-500">{product.brand}</p>
          <h3 className="mt-0.5 text-sm font-medium leading-snug">{product.name}</h3>
        </div>

        {/* <ul className="space-y-0.5">
          {product.specs.map((spec) => (
            <li key={spec} className="spec-tag">{spec}</li>
          ))}
        </ul> */}

        <div className="mt-auto flex items-baseline gap-2 pt-1">
          <span className="font-display text-sm font-semibold">{formatKes(product.price)}</span>
          {product.oldPrice && (
            <span className="text-xs line-through" style={{ color: 'var(--color-text-soft)' }}>
              {formatKes(product.oldPrice)}
            </span>
          )}
        </div>

        <div className="mt-1 flex items-center justify-between gap-2">
          <Link
            to={`/product/${product.id}`}
            className="inline-flex items-center gap-1 rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors hover:bg-orange-50"
            style={{ borderColor: 'var(--color-line-soft)', color: 'var(--color-signal)' }}
          >
            View details
            <ArrowIcon className="h-3 w-3" />
          </Link>

        <a
          href={waLink(productOrderMessage(product))}
          target="_blank"
          rel="noopener noreferrer"
          className="group inline-flex items-center justify-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors hover:bg-green-500 hover:text-white"
          style={{ color: 'var(--color-order)' }}
        >
          Order
          <WhatsAppIcon className="h-3.5 w-3.5 opacity-0 transition-opacity group-hover:opacity-100" />
        </a>
        </div>
      </div>
    </div>
  )
}
