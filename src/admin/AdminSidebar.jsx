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

  const handleLogout = () => {
    logoutAdmin()
    navigate('/admin/login', { replace: true })
  }

  return (
    <aside
      className="hidden w-56 shrink-0 flex-col border-r border-gray-300 p-4 sm:flex"
      style={{ backgroundColor: 'var(--color-paper-raised)' }}
    >
      <p className="font-display text-lg font-semibold" style={{ color: 'var(--color-text)' }}>
        Verteck Admin
      </p>

      <nav className="mt-8 flex flex-1 flex-col gap-1 overflow-y-auto">
        {LINKS.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className="flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium transition-colors"
            style={({ isActive }) => ({
              backgroundColor: isActive ? 'var(--color-signal)' : 'transparent',
              color: isActive ? '#fff' : 'var(--color-text)',
            })}
          >
            <Icon className="h-4 w-4" />
            {label}
          </NavLink>
        ))}
      </nav>

      <button
        type="button"
        onClick={handleLogout}
        className="mt-4 flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium"
        style={{ color: 'var(--color-text-soft)' }}
      >
        <LogOut className="h-4 w-4" />
        Log out
      </button>
    </aside>
  )
}