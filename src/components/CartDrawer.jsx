import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react'
import { formatKes } from '../config'
import { useCart } from '../store/CartContext'

const FREE_DELIVERY_THRESHOLD = 100000

export default function CartDrawer({ open, onClose }) {
  const navigate = useNavigate()
  const { items, cartCount, subtotal, updateQuantity, removeFromCart } = useCart()
  const remaining = Math.max(0, FREE_DELIVERY_THRESHOLD - subtotal)
  const progress = Math.min(100, (subtotal / FREE_DELIVERY_THRESHOLD) * 100)

  if (!open) return null

  const goToCart = () => {
    onClose()
    navigate('/cart')
  }

  return (
    <div className="fixed inset-0 z-[90]" role="dialog" aria-modal="true" aria-label="Shopping cart">
      <button type="button" aria-label="Close cart" onClick={onClose} className="absolute inset-0 bg-black/35" />
      <aside className="absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-gray-200 px-5 py-4">
          <div>
            <h2 className="text-base font-semibold">Your cart</h2>
            <p className="mt-0.5 text-xs text-gray-500">{cartCount} item{cartCount === 1 ? '' : 's'}</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close cart" className="rounded-md p-2 text-gray-500 hover:bg-gray-100"><X className="h-5 w-5" /></button>
        </div>

        {items.length ? (
          <>
            <div className="border-b border-gray-100 px-5 py-4">
              <p className="text-xs text-gray-600">{remaining ? <>Add <strong>{formatKes(remaining)}</strong> more for free delivery.</> : <strong className="text-green-700">You qualify for free delivery.</strong>}</p>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-gray-100"><div className="h-full rounded-full accent-bg transition-all" style={{ width: `${progress}%` }} /></div>
            </div>
            <div className="flex-1 overflow-y-auto">
              {items.map((item) => (
                <div key={item.productId} className="flex gap-3 border-b border-gray-100 px-5 py-4">
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-md bg-gray-50"><img src={item.product.image} alt="" className="h-full w-full object-contain p-1" /></div>
                  <div className="min-w-0 flex-1">
                    <Link to={`/product/${item.product.id}`} onClick={onClose} className="line-clamp-2 text-xs font-semibold hover:underline">{item.product.name}</Link>
                    <p className="mt-1 text-xs font-bold accent-text">{formatKes(item.product.price)}</p>
                    <div className="mt-2 flex items-center justify-between gap-2">
                      <div className="flex items-center rounded-md border border-gray-200"><button type="button" onClick={() => updateQuantity(item.productId, item.quantity - 1)} className="p-1 hover:bg-gray-50" aria-label="Decrease quantity"><Minus className="h-3 w-3" /></button><span className="min-w-6 text-center text-[11px]">{item.quantity}</span><button type="button" onClick={() => updateQuantity(item.productId, item.quantity + 1)} className="p-1 hover:bg-gray-50" aria-label="Increase quantity"><Plus className="h-3 w-3" /></button></div>
                      <button type="button" onClick={() => removeFromCart(item.productId)} className="inline-flex items-center gap-1 text-[11px] text-red-600 hover:underline"><Trash2 className="h-3 w-3" /> Remove</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="border-t border-gray-200 px-5 py-5">
              <div className="flex items-center justify-between text-sm font-semibold"><span>Subtotal</span><span className="accent-text">{formatKes(subtotal)}</span></div>
              <p className="mt-1 text-[11px] text-gray-500">Delivery and taxes are calculated at checkout.</p>
              <button type="button" onClick={goToCart} className="mt-4 flex w-full items-center justify-center gap-2 rounded-md py-3 text-sm font-medium text-white accent-bg accent-hover-bg">View full cart <ArrowRight className="h-4 w-4" /></button>
              <button type="button" onClick={() => { onClose(); navigate('/customer/checkout') }} className="mt-2 w-full rounded-md border border-gray-300 py-2.5 text-xs font-medium hover:bg-gray-50">Proceed to checkout</button>
            </div>
          </>
        ) : (
          <div className="flex flex-1 flex-col items-center justify-center px-8 text-center"><ShoppingBag className="h-10 w-10 text-gray-300" /><p className="mt-4 text-sm font-semibold">Your cart is empty</p><p className="mt-1 text-xs text-gray-500">Add products to see them here.</p><Link to="/shop" onClick={onClose} className="mt-5 rounded-md px-4 py-2 text-xs font-medium text-white accent-bg accent-hover-bg">Start shopping</Link></div>
        )}
      </aside>
    </div>
  )
}
