import { categoryIcon } from './Icons'
import { WhatsAppIcon } from './Icons'
import { formatKes, productOrderMessage, waLink } from '../config'

export default function ProductCard({ product }) {
  const Icon = categoryIcon[categoryToIcon(product.category)]

  return (
    <div className="flex flex-col overflow-hidden rounded-lg border" style={{ borderColor: 'var(--color-line-soft)' }}>
      <div
        className="relative flex h-36 items-center justify-center border-b"
        style={{
          borderColor: 'var(--color-line-soft)',
          backgroundColor: 'var(--color-paper)',
          backgroundImage:
            'radial-gradient(var(--color-line-soft) 1px, transparent 1px)',
          backgroundSize: '14px 14px',
        }}
      >
        {product.badge && (
          <span
            className="absolute left-3 top-3 rounded-full px-2.5 py-1 text-[0.65rem] font-medium text-white"
            style={{ backgroundColor: product.badge === 'Deal' ? 'var(--color-ember)' : 'var(--color-signal)' }}
          >
            {product.badge}
          </span>
        )}
        <Icon className="h-14 w-14" style={{ color: 'var(--color-text)', opacity: 0.75 }} />
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div>
          <p className="spec-tag">{product.brand}</p>
          <h3 className="mt-0.5 text-sm font-medium leading-snug" style={{ color: 'var(--color-text)' }}>
            {product.name}
          </h3>
        </div>

        <ul className="space-y-1">
          {product.specs.map((spec) => (
            <li key={spec} className="spec-tag">{spec}</li>
          ))}
        </ul>

        <div className="mt-auto flex items-baseline gap-2 pt-1">
          <span className="font-display text-base font-semibold" style={{ color: 'var(--color-text)' }}>
            {formatKes(product.price)}
          </span>
          {product.oldPrice && (
            <span className="text-xs line-through" style={{ color: 'var(--color-text-soft)' }}>
              {formatKes(product.oldPrice)}
            </span>
          )}
        </div>

        <a
          href={waLink(productOrderMessage(product))}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-1 inline-flex items-center justify-center gap-2 rounded-md py-2 text-sm font-medium text-white transition-transform hover:scale-[1.01]"
          style={{ backgroundColor: 'var(--color-order)' }}
        >
          <WhatsAppIcon className="h-4 w-4" />
          Order on WhatsApp
        </a>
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
