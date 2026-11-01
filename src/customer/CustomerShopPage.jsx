import { ArrowRight, Heart, ShieldCheck, Sparkles, Truck } from 'lucide-react'
import { Link } from 'react-router-dom'
import { categories, getProductsByCategory } from '../data/products'
import { categoryIcon } from '../components/Icons'
import ProductGrid from '../components/ProductGrid'
import { getCustomerSession } from '../store/customerStore'

export default function CustomerShopPage() {
  const customer = getCustomerSession()

  return (
    <div className="mx-auto w-full max-w-7xl">
      <section className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-8">
        <div className="grid items-center gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide accent-text">Your personal shop</p>
            <h1 className="mt-2 text-3xl font-semibold leading-tight sm:text-4xl">Welcome back, {customer?.name?.split(' ')[0] || 'shopper'}.</h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-gray-600">Discover trusted electronics, see recommendations based on your interests, and keep your cart and wishlist close.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link to="/customer/catalog" className="inline-flex min-h-11 items-center gap-2 rounded-md px-4 py-3 text-xs font-medium text-white accent-bg">Browse all products <ArrowRight className="h-4 w-4" /></Link>
              <Link to="/customer/wishlist" className="inline-flex min-h-11 items-center gap-2 rounded-md border border-gray-300 px-4 py-3 text-xs font-medium hover:bg-gray-50"><Heart className="h-4 w-4" /> View wishlist</Link>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {[[ShieldCheck, 'Trusted products'], [Truck, 'Reliable delivery'], [Sparkles, 'Personal picks']].map(([Icon, label]) => <div key={label} className="rounded-xl border border-gray-200 bg-gray-50 p-3"><Icon className="h-5 w-5 accent-text" /><p className="mt-3 text-xs font-semibold leading-4">{label}</p></div>)}
          </div>
        </div>
      </section>

      <section className="mt-8">
        <div className="flex items-end justify-between gap-3"><div><p className="text-sm font-semibold uppercase tracking-wide accent-text">Shop by category</p><h2 className="mt-1 text-xl font-semibold sm:text-2xl">What are you looking for?</h2></div><Link to="/customer/catalog" className="text-xs font-medium accent-text hover:underline">View catalog</Link></div>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">{categories.map((category) => { const Icon = categoryIcon[category.icon]; return <Link key={category.id} to={`/customer/catalog?category=${category.id}`} className="rounded-xl border border-gray-200 bg-white p-4 transition-colors hover:border-[var(--color-signal)]"><Icon className="h-6 w-6 accent-text" /><p className="mt-3 text-sm font-semibold">{category.name}</p><p className="mt-1 text-xs text-gray-500">{getProductsByCategory(category.id).length} products</p></Link> })}</div>
      </section>

      <section className="mt-8">
        <div className="mb-1"><p className="text-sm font-semibold uppercase tracking-wide accent-text">Featured for you</p><h2 className="mt-1 text-xl font-semibold sm:text-2xl">Popular products</h2></div>
        <ProductGrid horizontalFilters />
      </section>
    </div>
  )
}
