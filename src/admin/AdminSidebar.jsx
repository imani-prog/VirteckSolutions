
import { useState } from 'react'
import {
  LayoutDashboard,
  Package,
  Tags,
  ClipboardList,
  Wallet,
  Users,
  Megaphone,
  Boxes,
  Settings,
  LogOut,
  Menu,
  X,
} from 'lucide-react'
import { NavLink, useNavigate } from 'react-router-dom'
import { logoutAdmin } from './adminAuth'

const LINKS = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/products', label: 'Products', icon: Package },
  { to: '/admin/categories', label: 'Categories', icon: Tags },
  { to: '/admin/inventory', label: 'Inventory', icon: Boxes },
  { to: '/admin/orders', label: 'Orders', icon: ClipboardList },
  { to: '/admin/customers', label: 'Customers', icon: Users },
  { to: '/admin/finance', label: 'Finance', icon: Wallet },
  { to: '/admin/marketing', label: 'Marketing', icon: Megaphone },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
]

export default function AdminSidebar() {
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)

  const handleLogout = () => {
    logoutAdmin()
    navigate('/admin/login', { replace: true })
  }

  const closeMobileSidebar = () => {
    setMobileOpen(false)
  }

  return (
    <>
      {/* Mobile hamburger */}
      <button
        type="button"
        onClick={() => setMobileOpen(true)}
        className="fixed left-4 top-4 z-[80] flex h-9 w-9 items-center justify-center rounded-lg border border-gray-300 shadow-sm lg:hidden"
        style={{
          backgroundColor: 'var(--color-paper-raised)',
          color: 'var(--color-text)',
        }}
        aria-label="Open admin navigation"
        aria-expanded={mobileOpen}
      >
        <Menu className="h-5 w-5" />
      </button>

      {/* Mobile overlay */}
      {mobileOpen && (
        <button
          type="button"
          aria-label="Close admin navigation"
          onClick={closeMobileSidebar}
          className="fixed inset-0 z-[70] bg-black/40 lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed inset-y-0 left-0 z-[75]
          flex w-56 shrink-0 flex-col
          border-r border-gray-300 p-4
          transition-transform duration-200 ease-out
          lg:translate-x-0
          ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}
        `}
        style={{
          backgroundColor: 'var(--color-paper-raised)',
        }}
      >
        {/* Sidebar header */}
        <div className="flex items-center justify-between">
          <div>
            <p
              className="text-lg font-semibold"
              
            >
              Virteck
            </p>

            <p
              className="text-[10px] font-medium uppercase tracking-wider text-gray-600"
              
            >
              Admin Panel
            </p>
          </div>

          {/* Mobile close button */}
          <button
            type="button"
            onClick={closeMobileSidebar}
            className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-gray-100 lg:hidden"
            style={{ color: 'var(--color-text-soft)' }}
            aria-label="Close admin navigation"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="mt-8 flex flex-1 flex-col gap-1 overflow-y-auto">
          {LINKS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={closeMobileSidebar}
              className="flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium transition-colors"
              style={({ isActive }) => ({
                backgroundColor: isActive
                  ? 'var(--color-signal)'
                  : 'transparent',
                color: isActive ? '#fff' : 'var(--color-text)',
              })}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        {/* Logout */}
        <button
          type="button"
          onClick={handleLogout}
          className="mt-4 flex shrink-0 items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium transition-colors hover:bg-gray-100"
          style={{ color: 'var(--color-text-soft)' }}
        >
          <LogOut className="h-4 w-4" />
          Log out
        </button>
      </aside>
    </>
  )
}
