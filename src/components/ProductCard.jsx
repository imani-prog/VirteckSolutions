import { ArrowIcon, WhatsAppIcon } from './Icons'
import { formatKes, productOrderMessage, waLink } from '../config'
import { Link } from 'react-router-dom'

export default function ProductCard({ product }) {
  return (
    <div className="flex flex-col overflow-hidden hover:shadow-2xl rounded-lg border border-gray-300">
      <div
        className="relative flex h-28 items-center justify-center sm:h-40"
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

      <div className="flex flex-1 flex-col gap-1.5 p-2 sm:gap-2 sm:p-3">
        <div>
          <p className="text-[0.65rem] font-medium text-gray-500 sm:text-xs">{product.brand}</p>
          <h3 className="mt-0.5 text-xs font-medium leading-snug sm:text-sm">{product.name}</h3>
        </div>

        <div className="mt-auto flex items-baseline gap-1.5 pt-0.5 sm:gap-2 sm:pt-1">
          <span className="font-display text-xs font-bold text-orange-600 sm:text-sm">{formatKes(product.price)}</span>
          {product.oldPrice && (
            <span className="text-[0.65rem] line-through text-gray-500 sm:text-xs">
              {formatKes(product.oldPrice)}
            </span>
          )}
        </div>

        <div className="mt-0.5 flex items-center justify-between gap-1.5 sm:mt-1 sm:gap-2">
          <Link
            to={`/product/${product.id}`}
            className="inline-flex items-center gap-1 rounded-md border border-gray-300 px-2 py-1 text-[0.65rem] font-medium transition-colors hover:text-orange-500 hover:font-semibold sm:px-2.5 sm:py-1.5 sm:text-xs"
          >
            View details
            <ArrowIcon className="h-2.5 w-2.5 sm:h-3 sm:w-3" />
          </Link>

            <a
              href={waLink(productOrderMessage(product))}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center bg-orange-500 text-white justify-center gap-1 border border-gray-300 rounded-md px-2 py-1 font-medium text-[0.65rem] transition-colors hover:bg-green-500 hover:text-white sm:gap-1.5 sm:px-2.5 sm:py-1.5 sm:text-xs"
            >
              Shop Now
              <WhatsAppIcon className="h-3 w-3 opacity-0 transition-opacity group-hover:opacity-100 sm:h-3.5 sm:w-3.5" />
            </a>
        </div>
      </div>
    </div>
  )
}