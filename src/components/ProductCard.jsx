import { categoryIcon } from './Icons'
import { WhatsAppIcon } from './Icons'
import { formatKes, productOrderMessage, waLink } from '../config'

export default function ProductCard({ product }) {
  const Icon = categoryIcon[categoryToIcon(product.category)]

  return (
    <div className="flex flex-col overflow-hidden rounded-lg border border-gray-300" >
      <div
        className="relative flex h-36 items-center justify-center border-b"
        style={{
          borderColor: 'var(--color-line-soft)',

          backgroundSize: '15px 15px',
        }}
      >
        {product.badge && (
          <span
            className="absolute left-3 top-3 rounded-full px-2.5 py-1 text-[0.65rem] font-medium text-white"
            style={{ backgroundColor: product.badge === 'Deal' ? 'var(--color-ember)' : 'var(--color-ember)' }}
          >
            {product.badge}
          </span>
        )}
        {product.image ? (
          <img
            src={product.image}
            alt={product.name}
            className="h-full w-full object-contain p-4"
          />
        ) : (
          <div className="h-full w-full flex items-center justify-center p-4">
            <p className="text-sm text-gray-500">No image available</p>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div>
          <p className="text-sm font-medium text-gray-500" >
            {product.brand}
          </p>
          <h3 className="mt-0.5 text-sm font-medium leading-snug" >
            {product.name}
          </h3>
        </div>

        <ul className="space-y-1">
          {product.specs.map((spec) => (
            <li key={spec} className="spec-tag">{spec}</li>
          ))}
        </ul>

        <div className="mt-auto flex items-baseline gap-2 pt-1">
          <span className="font-display text-base font-semibold" >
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
