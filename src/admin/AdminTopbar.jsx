import { NavLink } from 'react-router-dom'
import { LayoutDashboard, Package, Tags, ClipboardList } from 'lucide-react'

const LINKS = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/products', label: 'Products', icon: Package },
  { to: '/admin/categories', label: 'Categories', icon: Tags },
  { to: '/admin/orders', label: 'Orders', icon: ClipboardList },
]

export default function AdminTopbar() {
  return (
    <header
      className="border-b border-gray-300 px-4 py-3 sm:px-6"
      style={{ backgroundColor: 'var(--color-paper-raised)' }}
    >
      <p className="font-display text-base font-semibold sm:hidden" style={{ color: 'var(--color-text)' }}>
        Virteck Admin
      </p>
      <nav className="mt-2 flex gap-1 overflow-x-auto sm:hidden">
        {LINKS.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className="flex shrink-0 items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium"
            style={({ isActive }) => ({
              backgroundColor: isActive ? 'var(--color-signal)' : 'transparent',
              color: isActive ? '#fff' : 'var(--color-text)',
            })}
          >
            <Icon className="h-3.5 w-3.5" />
            {label}
          </NavLink>
        ))}
      </nav>
      <p className="hidden text-sm sm:block" style={{ color: 'var(--color-text-soft)' }}>
        Manage your catalog, categories, and orders.
      </p>
    </header>
  )
}