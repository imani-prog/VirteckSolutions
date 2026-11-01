import { ArrowRight, Heart, Package, ShoppingBag, Sparkles, Truck } from 'lucide-react'
import { Link } from 'react-router-dom'
import { categories, products } from '../data/products'
import { categoryIcon } from '../components/Icons'
import ProductCard from '../components/ProductCard'
import { getCustomerSession } from '../store/customerStore'
import { useCart } from '../store/CartContext'

export default function CustomerHomePage() {
  const customer = getCustomerSession()
  const { cartCount, subtotal } = useCart()
  const featuredProducts = products.filter((product) => product.badge || product.oldPrice).slice(0, 4)

  return (
    <div className="mx-auto w-full max-w-7xl">
      <section className="overflow-hidden rounded-2xl bg-slate-950 text-white">
        <div className="grid items-center gap-8 p-6 sm:p-9 lg:grid-cols-[minmax(0,1fr)_300px]">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-teal-300">Customer home</p>
            <h1 className="mt-3 max-w-2xl text-3xl font-semibold leading-tight sm:text-4xl">Good to see you, {customer?.name?.split(' ')[0] || 'shopper'}.</h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-slate-300">Your private shopping space for hand-picked electronics, fast reorders, exclusive deals, and a simpler checkout.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link to="/customer/catalog" className="inline-flex min-h-11 items-center gap-2 rounded-md bg-teal-500 px-4 py-3 text-xs font-semibold text-slate-950 hover:bg-teal-400">Explore catalog <ArrowRight className="h-4 w-4" /></Link>
              <Link to="/customer/orders" className="inline-flex min-h-11 items-center gap-2 rounded-md border border-slate-700 px-4 py-3 text-xs font-semibold hover:bg-slate-900"><Package className="h-4 w-4" /> Track orders</Link>
            </div>
          </div>
          <div className="rounded-xl border border-slate-700 bg-slate-900 p-4">
            <p className="text-xs font-semibold text-slate-400">Your shopping snapshot</p>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <Link to="/customer/cart" className="rounded-lg bg-slate-800 p-3 hover:bg-slate-700"><ShoppingBag className="h-4 w-4 text-teal-300" /><strong className="mt-2 block text-lg">{cartCount}</strong><span className="text-[11px] text-slate-400">Cart items</span></Link>
              <Link to="/customer/wishlist" className="rounded-lg bg-slate-800 p-3 hover:bg-slate-700"><Heart className="h-4 w-4 text-teal-300" /><strong className="mt-2 block text-lg">Saved</strong><span className="text-[11px] text-slate-400">Wishlist</span></Link>
            </div>
            <p className="mt-4 text-xs text-slate-400">Current cart value <strong className="text-white">Ksh {subtotal.toLocaleString()}</strong></p>
          </div>
        </div>
      </section>

      <section className="mt-8">
        <div className="flex items-end justify-between"><div><p className="text-xs font-semibold uppercase tracking-[0.16em] accent-text">Shop your way</p><h2 className="mt-1 text-xl font-semibold">Browse categories</h2></div><Link to="/customer/catalog" className="text-xs font-medium accent-text hover:underline">View all</Link></div>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">{categories.map((category) => { const Icon = categoryIcon[category.icon]; return <Link key={category.id} to={`/customer/catalog?category=${category.id}`} className="group rounded-xl border border-gray-200 bg-white p-4 hover:border-[var(--color-signal)] hover:shadow-sm"><Icon className="h-6 w-6 accent-text" /><p className="mt-4 text-sm font-semibold">{category.name}</p><p className="mt-1 text-xs text-gray-500">Explore collection <ArrowRight className="ml-1 inline h-3 w-3 transition-transform group-hover:translate-x-1" /></p></Link> })}</div>
      </section>

      <section className="mt-8">
        <div className="flex items-end justify-between"><div><p className="text-xs font-semibold uppercase tracking-[0.16em] accent-text">Picked for you</p><h2 className="mt-1 text-xl font-semibold">Featured deals</h2></div><Link to="/customer/catalog" className="text-xs font-medium accent-text hover:underline">See more products</Link></div>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">{featuredProducts.map((product) => <ProductCard key={product.id} product={product} />)}</div>
      </section>

      <section className="mt-8 grid gap-3 sm:grid-cols-3">
        {[['Personal recommendations', 'Products selected for your shopping interests.', Sparkles, '/customer/catalog'], ['Saved for later', 'Keep products you love close at hand.', Heart, '/customer/wishlist'], ['Reliable delivery', 'Track every order from checkout to arrival.', Truck, '/customer/orders']].map(([title, description, Icon, to]) => <Link key={title} to={to} className="rounded-xl border border-gray-200 bg-white p-4 hover:border-[var(--color-signal)]"><Icon className="h-5 w-5 accent-text" /><h3 className="mt-3 text-sm font-semibold">{title}</h3><p className="mt-1 text-xs leading-5 text-gray-500">{description}</p></Link>)}
      </section>
    </div>
  )
}
