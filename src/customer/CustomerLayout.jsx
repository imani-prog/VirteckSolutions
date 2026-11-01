import { useState } from 'react'
import { Link, NavLink, Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  Heart,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Search,
  ShoppingCart,
  User,
  X,
} from 'lucide-react'
import { getCustomerSession } from '../store/customerStore'
import { logoutCustomer } from '../store/customerAuth'
import { notifyCustomerSessionChanged, useCart } from '../store/CartContext'

const links = [
  { to: '/customer/shop', label: 'Shop products', icon: Search },
  { to: '/customer/dashboard', label: 'Overview', icon: LayoutDashboard },
  { to: '/customer/orders', label: 'My orders', icon: Package },
  { to: '/customer/wishlist', label: 'Wishlist', icon: Heart },
  { to: '/customer/profile', label: 'Profile settings', icon: User },
]

function CustomerSidebar({ mobileOpen, close }) {
  const navigate = useNavigate()
  const { cartCount } = useCart()

  const signOut = () => {
    logoutCustomer()
    notifyCustomerSessionChanged()
    navigate('/', { replace: true })
  }

  return (
    <>
      {mobileOpen && <button type="button" aria-label="Close customer navigation" onClick={close} className="fixed inset-0 z-70 bg-black/40 lg:hidden" />}
      <aside className={`fixed inset-y-0 left-0 z-80 flex w-64 shrink-0 flex-col border-r border-gray-200 bg-white p-4 shadow-xl transition-transform lg:translate-x-0 lg:shadow-none ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex items-center justify-between border-b border-gray-100 pb-5">
          <div><Link to="/customer/shop" onClick={close} className="text-lg font-semibold accent-text">Virteck</Link><p className="text-[10px] font-medium uppercase tracking-wider text-gray-500">Customer portal</p></div>
          <button type="button" onClick={close} aria-label="Close customer navigation" className="flex h-9 w-9 items-center justify-center rounded-md hover:bg-gray-100 lg:hidden"><X className="h-5 w-5" /></button>
        </div>
        <nav className="mt-6 flex flex-1 flex-col gap-1">
          {links.map(({ to, label, icon: Icon }) => <NavLink key={to} to={to} onClick={close} className="flex min-h-11 items-center gap-3 rounded-md px-3 text-sm font-medium transition-colors" style={({ isActive }) => ({ backgroundColor: isActive ? 'var(--color-signal)' : 'transparent', color: isActive ? 'var(--color-signal-contrast)' : '#364153' })}><Icon className="h-4 w-4 shrink-0" /><span>{label}</span></NavLink>)}
          <NavLink to="/customer/cart" onClick={close} className="flex min-h-11 items-center gap-3 rounded-md px-3 text-sm font-medium transition-colors" style={({ isActive }) => ({ backgroundColor: isActive ? 'var(--color-signal)' : 'transparent', color: isActive ? 'var(--color-signal-contrast)' : '#364153' })}><ShoppingCart className="h-4 w-4 shrink-0" /><span className="flex-1">Cart</span>{cartCount > 0 && <span className="rounded-full bg-gray-100 px-1.5 py-0.5 text-[10px] text-gray-700">{cartCount}</span>}</NavLink>
        </nav>
        <div className="border-t border-gray-100 pt-4"><button type="button" onClick={signOut} className="flex min-h-11 w-full items-center gap-3 rounded-md px-3 text-sm font-medium text-red-600 hover:bg-red-50"><LogOut className="h-4 w-4" /> Sign out</button></div>
      </aside>
    </>
  )
}

export default function CustomerLayout() {
  const customer = getCustomerSession()
  const location = useLocation()
  const [mobileOpen, setMobileOpen] = useState(false)
  const { cartCount } = useCart()

  if (!customer) return <Navigate to={`/customer/login?redirect=${encodeURIComponent(location.pathname)}`} replace />

  return <div className="min-h-screen bg-gray-50"><CustomerSidebar mobileOpen={mobileOpen} close={() => setMobileOpen(false)} /><div className="lg:ml-64"><header className="sticky top-0 z-60 flex min-h-16 items-center justify-between border-b border-gray-200 bg-white px-4 sm:px-6"><button type="button" onClick={() => setMobileOpen(true)} aria-label="Open customer navigation" className="flex h-10 w-10 items-center justify-center rounded-md border border-gray-200 lg:hidden"><Menu className="h-5 w-5" /></button><div className="hidden text-sm font-semibold text-gray-800 sm:block">Customer portal</div><div className="ml-auto flex items-center gap-3"><Link to="/customer/cart" className="relative flex h-10 w-10 items-center justify-center rounded-md hover:bg-gray-50" aria-label={`Cart with ${cartCount} items`}><ShoppingCart className="h-5 w-5" />{cartCount > 0 && <span className="absolute right-0 top-0 flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[9px] font-bold text-white accent-bg">{cartCount}</span>}</Link><Link to="/customer/profile" className="flex items-center gap-2 rounded-md px-2 py-2 hover:bg-gray-50"><span className="hidden text-right sm:block"><span className="block text-xs font-semibold">{customer.name}</span><span className="block max-w-36 truncate text-[10px] text-gray-500">{customer.email}</span></span><span className="flex h-9 w-9 items-center justify-center rounded-full accent-bg text-xs font-bold text-white">{customer.name.charAt(0).toUpperCase()}</span></Link></div></header><main className="min-h-[calc(100vh-4rem)] p-4 sm:p-6"><Outlet /></main></div></div>
}
