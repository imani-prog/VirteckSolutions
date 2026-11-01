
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
  UserCog,
  ScrollText,
  LogOut,
  Menu,
  X,
} from 'lucide-react'
import { NavLink, useNavigate } from 'react-router-dom'
import { logoutAdmin } from './adminAuth'
import { useAccent } from '../accentTheme'
import { can } from './adminAccess'

const LINKS = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true, permission: 'dashboard.view' },
  { to: '/admin/products', label: 'Products', icon: Package, permission: 'products.view' },
  { to: '/admin/categories', label: 'Categories', icon: Tags, permission: 'products.manage' },
  { to: '/admin/inventory', label: 'Inventory', icon: Boxes, permission: 'inventory.view' },
  { to: '/admin/orders', label: 'Orders', icon: ClipboardList, permission: 'orders.view' },
  { to: '/admin/customers', label: 'Customers', icon: Users, permission: 'customers.view' },
  { to: '/admin/finance', label: 'Finance', icon: Wallet, permission: 'finance.view' },
  { to: '/admin/marketing', label: 'Marketing', icon: Megaphone, permission: 'marketing.manage' },
  { to: '/admin/team', label: 'Team & permissions', icon: UserCog, permission: 'team.manage' },
  { to: '/admin/audit-logs', label: 'Audit logs', icon: ScrollText, permission: 'audit.view' },
  { to: '/admin/settings', label: 'Settings', icon: Settings, permission: 'team.manage' },
]

export default function AdminSidebar() {
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)
  const { accent, accents, setAccent } = useAccent()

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
        className="fixed left-4 top-4 z-80 flex h-9 w-9 items-center justify-center rounded-lg border border-gray-300 shadow-sm lg:hidden"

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
          className="fixed inset-0 z-70 bg-black/40 lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed inset-y-0 left-0 z-75
          flex w-56 shrink-0 flex-col
          border-r border-gray-300 p-4
          transition-transform duration-200 ease-out
          lg:translate-x-0 bg-white
          ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}
        `}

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
              className="text-[10px] font-medium tracking-wider text-gray-600"
              
            >
              Admin Panel
            </p>
          </div>

          {/* Mobile close button */}
          <button
            type="button"
            onClick={closeMobileSidebar}
            className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-gray-100 lg:hidden"
            
            aria-label="Close admin navigation"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="mt-8 flex flex-1 flex-col gap-1 overflow-y-auto">
          {LINKS.filter((link) => can(link.permission)).map(({ to, label, icon: Icon, end }) => (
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
                color: isActive ? 'var(--color-signal-contrast)' : '#364153',
              })}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="mt-4 border-t border-gray-200 pt-4">
          <p className="px-3 text-[10px] font-semibold uppercase tracking-wider text-gray-500">
            Accent color
          </p>
          <div className="mt-2 grid grid-cols-5 gap-1.5 px-3" role="group" aria-label="Choose accent color">
            {accents.map((option) => (
              <button
                key={option.id}
                type="button"
                title={option.label}
                aria-label={`${option.label} accent`}
                aria-pressed={accent.id === option.id}
                onClick={() => setAccent(option.id)}
                className="h-6 w-6 rounded-full border-2 border-white shadow-sm ring-1 ring-gray-300 transition-transform hover:scale-110 focus-visible:ring-2 focus-visible:ring-signal"
                style={{ backgroundColor: option.signal, outline: accent.id === option.id ? '2px solid var(--color-signal)' : undefined, outlineOffset: '2px' }}
              />
            ))}
          </div>
          <p className="mt-2 px-3 text-[10px] text-gray-500">{accent.label}</p>
        </div>

        {/* Logout */}
        <button
          type="button"
          onClick={handleLogout}
          className="mt-4 flex shrink-0 items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium transition-colors hover:bg-gray-100"
          
        >
          <LogOut className="h-4 w-4" />
          Log out
        </button>
      </aside>
    </>
  )
}
