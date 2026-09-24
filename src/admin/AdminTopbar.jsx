import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  Package,
  Tags,
  ClipboardList,
  Bell,
  Search,
  Settings,
  UserCircle,
  LogOut,
  ChevronDown,
  Plus,
  TrendingUp,
  Package as PackageIcon,
  ShoppingBag,
} from 'lucide-react'
import { useState } from 'react'
import { getProducts, getOrders, getCategories } from './adminStore'

const LINKS = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/products', label: 'Products', icon: Package },
  { to: '/admin/categories', label: 'Categories', icon: Tags },
  { to: '/admin/orders', label: 'Orders', icon: ClipboardList },
]

export default function AdminTopbar() {
  const [profileOpen, setProfileOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)

  const products = getProducts()
  const orders = getOrders()
  const categories = getCategories()

  const quickStats = [
    { label: 'Products', value: products.length, icon: PackageIcon },
    { label: 'Orders', value: orders.length, icon: ShoppingBag },
    { label: 'Categories', value: categories.length, icon: Tags },
  ]

  return (
    <header
      className="sticky top-0 z-30 border-b border-gray-200 shadow-sm"
      style={{ backgroundColor: 'var(--color-paper-raised)' }}
    >
      {/* Main navbar */}
      <div className="flex h-14 items-center justify-between gap-3 px-3 sm:px-4">
        {/* Brand / Quick Stats */}
        <div className="flex min-w-0 items-center gap-3">
          
        </div>

        {/* Right-side actions */}
        <div className="flex items-center gap-5">
        
          {/* Search */}
          <button
            type="button"
            onClick={() => setSearchOpen(!searchOpen)}
            className="hidden h-8 items-center gap-4.5 rounded-md border border-gray-200 px-7 text-xs transition-colors hover:bg-gray-50 sm:flex"
            
          >
            <Search className="h-3.5 w-3.5" />
            <span>Search</span>
           
          </button>

          {/* Notifications */}
          <button
            type="button"
            className="relative flex h-8 w-8 items-center justify-center rounded-md transition-colors hover:bg-gray-100"
            style={{ color: 'var(--color-text-soft)' }}
            aria-label="Notifications"
          >
            <Bell className="h-4 w-4" />
            {orders.length > 0 && (
              <span
                className="absolute right-1 top-1 flex h-3.5 w-3.5 items-center justify-center rounded-full text-[8px] font-bold text-white"
                style={{ backgroundColor: 'var(--color-signal)' }}
              >
                {orders.length > 9 ? '9+' : orders.length}
              </span>
            )}
          </button>

          {/* Settings */}
          <NavLink
            to="/admin/settings"
            className="hidden h-8 w-8 items-center justify-center rounded-md transition-colors hover:bg-gray-100 sm:flex"
            style={{ color: 'var(--color-text-soft)' }}
            aria-label="Settings"
          >
            <Settings className="h-4 w-4" />
          </NavLink>

          {/* Divider */}
          <div className="mx-0.5 hidden h-6 w-px bg-gray-200 sm:block" />

          {/* Admin profile */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setProfileOpen((open) => !open)}
              className="flex items-center gap-1.5 rounded-md px-1.5 py-1 transition-colors hover:bg-gray-100"
            >
              <div
                className="flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold"
                style={{
                  backgroundColor: 'var(--color-signal)',
                  color: '#fff',
                }}
              >
                A
              </div>

              <div className="hidden text-left lg:block">
                <p
                  className="text-xs font-semibold leading-tight"
                  style={{ color: 'var(--color-text)' }}
                >
                  Admin
                </p>
                <p
                  className="text-[10px] leading-tight"
                  style={{ color: 'var(--color-text-soft)' }}
                >
                  virteck.com
                </p>
              </div>

              <ChevronDown
                className="hidden h-3 w-3 lg:block"
                style={{ color: 'var(--color-text-soft)' }}
              />
            </button>

            {profileOpen && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setProfileOpen(false)}
                />
                <div
                  className="absolute right-0 top-full z-50 mt-1.5 w-48 overflow-hidden rounded-lg border border-gray-200 shadow-lg"
                  style={{
                    backgroundColor: 'var(--color-paper-raised)',
                  }}
                >
                  <div className="border-b border-gray-200 px-3 py-2">
                    <p
                      className="text-xs font-semibold"
                      style={{ color: 'var(--color-text)' }}
                    >
                      Administrator
                    </p>
                    <p
                      className="mt-0.5 text-[10px]"
                      style={{ color: 'var(--color-text-soft)' }}
                    >
                      admin@virteck.com
                    </p>
                  </div>

                  <div className="p-1">
                    <NavLink
                      to="/admin/profile"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2 rounded-md px-2.5 py-1.5 text-xs hover:bg-gray-100"
                      style={{ color: 'var(--color-text)' }}
                    >
                      <UserCircle className="h-3.5 w-3.5" />
                      Profile
                    </NavLink>

                    <NavLink
                      to="/admin/settings"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2 rounded-md px-2.5 py-1.5 text-xs hover:bg-gray-100"
                      style={{ color: 'var(--color-text)' }}
                    >
                      <Settings className="h-3.5 w-3.5" />
                      Settings
                    </NavLink>

                    <div className="my-1 h-px bg-gray-200" />

                    <button
                      type="button"
                      className="flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-xs hover:bg-gray-100"
                      style={{ color: 'var(--color-text)' }}
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      Sign out
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Mobile navigation */}
      <nav className="flex gap-0.5 overflow-x-auto border-t border-gray-200 px-2 py-1.5 md:hidden">
        {LINKS.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className="flex shrink-0 items-center gap-1 rounded-md px-2.5 py-1.5 text-[11px] font-medium transition-colors"
            style={({ isActive }) => ({
              backgroundColor: isActive
                ? 'var(--color-signal)'
                : 'transparent',
              color: isActive ? '#fff' : 'var(--color-text)',
            })}
          >
            <Icon className="h-3 w-3" />
            {label}
          </NavLink>
        ))}
      </nav>

      {/* Search overlay */}
      {searchOpen && (
        <div className="absolute inset-x-0 top-full z-40 border-b border-gray-200 bg-white p-3 shadow-md">
          <div className="mx-auto max-w-2xl">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search products, orders, categories..."
                className="w-full rounded-md border border-gray-200 py-2 pl-10 pr-10 text-sm outline-none focus:border-orange-500"
                autoFocus
              />
              <button
                onClick={() => setSearchOpen(false)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-500 hover:text-gray-700"
              >
                ESC
              </button>
            </div>
            <div className="mt-2 flex gap-2 text-xs">
              <span className="text-gray-500">Quick links:</span>
              <button className="text-orange-600 hover:underline">Products</button>
              <button className="text-orange-600 hover:underline">Orders</button>
              <button className="text-orange-600 hover:underline">Categories</button>
            </div>
          </div>
        </div>
      )}
    </header>
  )
}