import { useState } from 'react'
import { Link, Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { Heart, LayoutDashboard, LogOut, Package, Search, ShoppingCart, User, ChevronRight } from 'lucide-react'
import { getCustomerSession } from '../store/customerStore'
import { logoutCustomer } from '../store/customerAuth'
import { notifyCustomerSessionChanged, useCart } from '../store/CartContext'

const accountLinks = [
  { to: '/customer/dashboard', label: 'Overview', icon: LayoutDashboard },
  { to: '/customer/orders', label: 'My orders', icon: Package },
  { to: '/customer/wishlist', label: 'Wishlist', icon: Heart },
  { to: '/customer/profile', label: 'Profile settings', icon: User },
]

export default function CustomerLayout() {
  const customer = getCustomerSession()
  const location = useLocation()
  const navigate = useNavigate()
  const { cartCount } = useCart()
  const [accountOpen, setAccountOpen] = useState(false)

  if (!customer) return <Navigate to={`/customer/login?redirect=${encodeURIComponent(location.pathname)}`} replace />

  const signOut = () => {
    logoutCustomer()
    notifyCustomerSessionChanged()
    setAccountOpen(false)
    navigate('/', { replace: true })
  }

  const isAccountPage = location.pathname === '/customer/dashboard'
    || location.pathname === '/customer/profile'
    || location.pathname === '/customer/orders'
    || location.pathname.startsWith('/customer/orders/')
    || location.pathname === '/customer/wishlist'

  const inPageNavigation = (
    <aside className="h-fit rounded-xl border border-gray-200 bg-white p-4 sm:p-5 lg:sticky lg:top-24">
      <div className="border-b border-gray-100 pb-4">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full accent-bg text-2xl font-semibold text-white">{customer.name.charAt(0).toUpperCase()}</div>
        <p className="mt-3 text-center text-sm font-semibold">{customer.name}</p>
        <p className="mt-1 truncate text-center text-[11px] text-gray-500">{customer.email}</p>
      </div>
      <nav className="mt-4 space-y-1" aria-label="Account navigation">
        {accountLinks.map(({ to, label, icon: Icon }) => {
          const active = location.pathname === to || (to === '/customer/orders' && location.pathname.startsWith('/customer/orders/'))
          return <Link key={to} to={to} className={`flex min-h-10 items-center gap-3 rounded-lg px-3 text-xs font-medium ${active ? 'accent-bg text-white' : 'text-gray-600 hover:bg-gray-50'}`}><Icon className="h-4 w-4" /> {label}<ChevronRight className="ml-auto h-3.5 w-3.5 opacity-50" /></Link>
        })}
      </nav>
    </aside>
  )

  const accountMenu = (
    <div role="menu" className="absolute right-0 top-full z-70 mt-2 w-60 overflow-hidden rounded-lg border border-gray-200 bg-white py-1 shadow-xl">
      <div className="border-b border-gray-100 px-4 py-3"><p className="text-xs font-semibold">{customer.name}</p><p className="mt-1 truncate text-[11px] text-gray-500">{customer.email}</p></div>
      <Link to="/customer/home" onClick={() => setAccountOpen(false)} className="flex min-h-10 items-center gap-3 px-4 text-xs font-medium hover:bg-gray-50"><Search className="h-4 w-4" /> Home</Link>
      <Link to="/customer/catalog" onClick={() => setAccountOpen(false)} className="flex min-h-10 items-center gap-3 px-4 text-xs font-medium hover:bg-gray-50"><Package className="h-4 w-4" /> Browse products</Link>
      {accountLinks.map(({ to, label, icon: Icon }) => <Link key={to} to={to} onClick={() => setAccountOpen(false)} className="flex min-h-10 items-center gap-3 px-4 text-xs font-medium hover:bg-gray-50"><Icon className="h-4 w-4" /> {label}</Link>)}
      <Link to="/customer/cart" onClick={() => setAccountOpen(false)} className="flex min-h-10 items-center gap-3 px-4 text-xs font-medium hover:bg-gray-50"><ShoppingCart className="h-4 w-4" /> Cart {cartCount > 0 && <span className="ml-auto rounded-full bg-gray-100 px-1.5 py-0.5 text-[10px]">{cartCount}</span>}</Link>
      <button type="button" onClick={signOut} className="mt-1 flex min-h-10 w-full items-center gap-3 border-t border-gray-100 px-4 text-left text-xs font-medium text-red-600 hover:bg-red-50"><LogOut className="h-4 w-4" /> Sign out</button>
    </div>
  )

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="sticky top-0 z-60 flex min-h-16 items-center justify-between border-b border-gray-200 bg-white px-4 sm:px-6">
        <Link to="/customer/home" className="text-sm font-semibold accent-text">Virteck <span className="ml-1 text-[10px] font-medium uppercase tracking-wider text-gray-500">Customer portal</span></Link>
        <div className="ml-auto flex items-center gap-2 sm:gap-3">
          <Link to="/customer/cart" className="relative flex h-10 w-10 items-center justify-center rounded-md hover:bg-gray-50" aria-label={`Cart with ${cartCount} items`}><ShoppingCart className="h-5 w-5" />{cartCount > 0 && <span className="absolute right-0 top-0 flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[9px] font-bold text-white accent-bg">{cartCount}</span>}</Link>
          <div className="relative">
            <button type="button" onClick={() => setAccountOpen((current) => !current)} aria-expanded={accountOpen} aria-haspopup="menu" className="flex items-center gap-2 rounded-md px-2 py-2 hover:bg-gray-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-signal)]">
              <span className="hidden text-right sm:block"><span className="block text-xs font-semibold">{customer.name}</span><span className="block max-w-36 truncate text-[10px] text-gray-500">{customer.email}</span></span>
              <span className="flex h-9 w-9 items-center justify-center rounded-full accent-bg text-xs font-bold text-white">{customer.name.charAt(0).toUpperCase()}</span>
            </button>
            {accountOpen && accountMenu}
          </div>
        </div>
      </header>
      <main className="min-h-[calc(100vh-4rem)] p-4 sm:p-6">
        {isAccountPage ? <div className="mx-auto grid w-full max-w-7xl items-start gap-5 lg:grid-cols-[230px_minmax(0,1fr)]">{inPageNavigation}<div><Outlet /></div></div> : <Outlet />}
      </main>
    </div>
  )
}
