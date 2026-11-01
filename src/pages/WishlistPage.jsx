import { useMemo, useState } from 'react'
import { Heart, ShoppingBag } from 'lucide-react'
import { Link } from 'react-router-dom'
import { getProducts } from '../admin/adminStore'
import { isPublicProduct } from '../data/products'
import ProductCard from '../components/ProductCard'
import { PERSONALIZATION_KEYS, readLocalStorage, writeLocalStorage } from '../utils/personalization'

export default function WishlistPage() {
  const [favoriteIds, setFavoriteIds] = useState(() => readLocalStorage(PERSONALIZATION_KEYS.favoriteProducts, []))
  const products = useMemo(() => getProducts().filter(isPublicProduct).filter((product) => favoriteIds.includes(product.id)), [favoriteIds])

  const toggleFavorite = (productId) => {
    setFavoriteIds((current) => {
      const next = current.includes(productId) ? current.filter((id) => id !== productId) : [...current, productId]
      writeLocalStorage(PERSONALIZATION_KEYS.favoriteProducts, next)
      return next
    })
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-5 py-8 sm:py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><p className="text-sm font-semibold uppercase tracking-wide accent-text">Your wishlist</p><h1 className="mt-1 text-2xl font-semibold sm:text-3xl">Saved for later</h1><p className="mt-1 text-sm text-gray-500">Keep products you love close and come back when you are ready.</p></div>
        <Link to="/customer/shop" className="rounded-md border border-gray-300 px-4 py-2 text-xs font-medium hover:bg-gray-50">Continue shopping</Link>
      </div>
      {products.length ? (
        <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">{products.map((product) => <ProductCard key={product.id} product={product} isFavorite onToggleFavorite={toggleFavorite} />)}</div>
      ) : (
        <div className="mt-10 rounded-lg border border-dashed border-gray-300 px-5 py-16 text-center"><Heart className="mx-auto h-10 w-10 text-gray-300" /><h2 className="mt-4 text-lg font-semibold">Your wishlist is empty</h2><p className="mt-2 text-sm text-gray-500">Tap the heart on any product to save it here.</p><Link to="/customer/shop" className="mt-6 inline-flex items-center gap-2 rounded-md px-4 py-2.5 text-xs font-medium text-white accent-bg"><ShoppingBag className="h-3.5 w-3.5" /> Explore products</Link></div>
      )}
    </div>
  )
}
