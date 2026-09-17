import { ArrowIcon, WhatsAppIcon } from './Icons'
import { formatKes, productOrderMessage, waLink } from '../config'
import { Link } from 'react-router-dom'
import { Heart, Scale } from 'lucide-react'

export default function ProductCard({ product, isCompared = false, compareDisabled = false, isFavorite = false, onToggleFavorite, onToggleCompare, viewMode = 'grid' }) {
  return (
    <div className={`flex overflow-hidden rounded-lg border border-gray-300 transition-shadow hover:shadow-xl ${viewMode === 'list' ? 'flex-row' : 'flex-col'}`}>
      <div
        className={`relative flex items-center justify-center ${viewMode === 'list' ? 'h-28 w-28 shrink-0 sm:h-36 sm:w-40' : 'h-28 sm:h-40'}`}
        style={{
          backgroundSize: '15px 15px',
        }}
      >
        {product.badge && (
          <span
            className="absolute left-2 top-2 rounded-full px-2 py-0.5 text-[0.6rem] font-medium text-white sm:left-3 sm:top-3 sm:px-2.5 sm:py-1 sm:text-[0.65rem]"
            style={{ backgroundColor: 'var(--color-ember)' }}
          >
            {product.badge}
          </span>
        )}
        {product.image ? (
          <img src={product.image} alt={product.name} className="h-full w-full object-contain p-1.5 sm:p-2" />
        ) : (
          <div className="flex h-full w-full items-center justify-center p-1.5 sm:p-2">
            <p className="text-[0.65rem] text-gray-500 sm:text-xs">No image available</p>
          </div>
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-1.5 overflow-hidden p-2 sm:gap-2 sm:p-3">
        <div>
          <div className="flex items-start justify-between gap-2">
            <p className="text-[0.65rem] font-medium text-gray-500 sm:text-xs">{product.brand}</p>
            <div className="flex min-w-0 shrink-0 items-center gap-1">
              {onToggleFavorite && (
                <button
                  type="button"
                  onClick={() => onToggleFavorite(product.id)}
                  aria-pressed={isFavorite}
                  aria-label={`${isFavorite ? 'Remove' : 'Save'} ${product.name} ${isFavorite ? 'from' : 'to'} favorites`}
                  className="flex h-7 w-7 items-center justify-center rounded-md border transition-colors hover:border-orange-500"
                  style={{ borderColor: isFavorite ? 'var(--color-signal)' : 'var(--color-line-soft)', color: isFavorite ? 'var(--color-signal)' : 'var(--color-text-soft)' }}
                >
                  <Heart className="h-3.5 w-3.5" fill={isFavorite ? 'currentColor' : 'none'} />
                </button>
              )}
              {onToggleCompare && (
                <button
                  type="button"
                  onClick={() => onToggleCompare(product.id)}
                  disabled={compareDisabled && !isCompared}
                  aria-pressed={isCompared}
                  aria-label={`${isCompared ? 'Remove' : 'Add'} ${product.name} ${isCompared ? 'from' : 'to'} comparison`}
                  title={compareDisabled && !isCompared ? 'Compare products from the same category' : undefined}
                  className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md border text-[0.6rem] font-medium transition-colors hover:border-orange-500 hover:text-orange-600 disabled:cursor-not-allowed disabled:opacity-40 sm:h-auto sm:w-auto sm:gap-1 sm:px-2 sm:py-1 sm:text-xs"
                  style={{
                    borderColor: isCompared ? 'var(--color-signal)' : 'var(--color-line-soft)',
                    color: isCompared ? 'var(--color-signal)' : 'var(--color-text-soft)',
                    backgroundColor: isCompared ? 'var(--color-paper)' : undefined,
                  }}
                >
                  <Scale className="h-3 w-3" />
                  <span className="hidden sm:inline">{isCompared ? 'Added' : 'Compare'}</span>
                </button>
              )}
            </div>
          </div>
          <h3 className="mt-0.5 text-xs font-medium leading-snug sm:text-sm">{product.name}</h3>
        </div>

        <div className="mt-auto flex items-baseline gap-1.5 pt-0.5 sm:gap-2 sm:pt-1">
          <span className="text-xs font-bold text-orange-600 sm:text-sm">{formatKes(product.price)}</span>
          {product.oldPrice && (
            <span className="text-[0.65rem] line-through text-gray-500 sm:text-xs">
              {formatKes(product.oldPrice)}
            </span>
          )}
        </div>

        <div className="mt-0.5 grid grid-cols-2 gap-1.5 sm:mt-1 sm:flex sm:items-center sm:justify-between sm:gap-2">
          <Link
            to={`/product/${product.id}`}
            className="inline-flex min-w-0 items-center justify-center gap-1 rounded-md border border-gray-300 px-1.5 py-1 text-[0.65rem] font-medium transition-colors hover:text-orange-500 hover:font-semibold sm:px-2.5 sm:py-1.5 sm:text-xs"
          >
            View details
            <ArrowIcon className="h-2.5 w-2.5 sm:h-3 sm:w-3" />
          </Link>

            <a
              href={waLink(productOrderMessage(product))}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex min-w-0 items-center justify-center gap-1 rounded-md border border-gray-300 bg-orange-500 px-1.5 py-1 text-[0.65rem] font-medium text-white transition-colors hover:bg-green-500 hover:text-white sm:gap-1.5 sm:px-2.5 sm:py-1.5 sm:text-xs"
            >
              Shop Now
              <WhatsAppIcon className="h-3 w-3 opacity-0 transition-opacity group-hover:opacity-100 sm:h-3.5 sm:w-3.5" />
            </a>
        </div>
      </div>
    </div>
  )
}