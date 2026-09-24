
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
} from 'lucide-react'
import { useState } from 'react'

const LINKS = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/products', label: 'Products', icon: Package },
  { to: '/admin/categories', label: 'Categories', icon: Tags },
  { to: '/admin/orders', label: 'Orders', icon: ClipboardList },
]

export default function AdminTopbar() {
  const [profileOpen, setProfileOpen] = useState(false)

  return (
    <header
      className="sticky top-0 z-30 border-b border-gray-300"
      style={{ backgroundColor: 'var(--color-paper-raised)' }}
    >
      {/* Main navbar */}
      <div className="flex h-16 items-center justify-between gap-4 px-4 sm:px-6">
        {/* Brand / Navigation */}
        <div className="flex min-w-0 items-center gap-6">
          {/* <div className="shrink-0">
            <p
              className="text-base font-bold tracking-tight"
              style={{ color: 'var(--color-text)' }}
            >
              Virteck
            </p>

            <p
              className="hidden text-[10px] font-medium uppercase tracking-wider sm:block"
              style={{ color: 'var(--color-text-soft)' }}
            >
              Admin
            </p>
          </div> */}

          {/* Desktop navigation */}
          {/* <nav className="hidden items-center gap-1 md:flex">
            {LINKS.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors"
                style={({ isActive }) => ({
                  backgroundColor: isActive
                    ? 'var(--color-signal)'
                    : 'transparent',
                  color: isActive
                    ? '#fff'
                    : 'var(--color-text-soft)',
                })}
              >
                <Icon className="h-4 w-4" />
                {label}
              </NavLink>
            ))}
          </nav> */}
        </div>

        {/* Right-side actions */}
        <div className="flex items-center gap-1.5">
          {/* Search */}
          <button
            type="button"
            className="hidden h-9 items-center gap-2 rounded-lg border border-gray-300 px-3 text-xs sm:flex"
            style={{
              color: 'var(--color-text-soft)',
              backgroundColor: 'var(--color-paper)',
            }}
          >
            <Search className="h-4 w-4" />
            <span>Search</span>
            <kbd className="ml-3 rounded border border-gray-300 px-1.5 py-0.5 text-[10px]">
              /
            </kbd>
          </button>

          {/* Notifications */}
          <button
            type="button"
            className="relative flex h-9 w-9 items-center justify-center rounded-lg transition-colors hover:bg-gray-100"
            style={{ color: 'var(--color-text-soft)' }}
            aria-label="Notifications"
          >
            <Bell className="h-[18px] w-[18px]" />

            <span
              className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full border-2"
              style={{
                backgroundColor: 'var(--color-signal)',
                borderColor: 'var(--color-paper-raised)',
              }}
            />
          </button>

          {/* Settings */}
          <NavLink
            to="/admin/settings"
            className="hidden h-9 w-9 items-center justify-center rounded-lg transition-colors hover:bg-gray-100 sm:flex"
            style={{ color: 'var(--color-text-soft)' }}
            aria-label="Settings"
          >
            <Settings className="h-[18px] w-[18px]" />
          </NavLink>

          {/* Divider */}
          <div className="mx-1 hidden h-7 w-px bg-gray-300 sm:block" />

          {/* Admin profile */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setProfileOpen((open) => !open)}
              className="flex items-center gap-2 rounded-lg px-2 py-1.5 transition-colors hover:bg-gray-100"
            >
              <div
                className="flex h-8 w-8 items-center justify-center rounded-full text-xs font-semibold"
                style={{
                  backgroundColor: 'var(--color-signal)',
                  color: '#fff',
                }}
              >
                A
              </div>

              <div className="hidden text-left lg:block">
                <p
                  className="text-xs font-semibold"
                  style={{ color: 'var(--color-text)' }}
                >
                  Administrator
                </p>
                <p
                  className="text-[10px]"
                  style={{ color: 'var(--color-text-soft)' }}
                >
                  Admin
                </p>
              </div>

              <ChevronDown
                className="hidden h-3.5 w-3.5 lg:block"
                style={{ color: 'var(--color-text-soft)' }}
              />
            </button>

            {profileOpen && (
              <div
                className="absolute right-0 top-full mt-2 w-52 overflow-hidden rounded-xl border border-gray-300 shadow-lg"
                style={{
                  backgroundColor: 'var(--color-paper-raised)',
                }}
              >
                <div className="border-b border-gray-200 px-4 py-3">
                  <p
                    className="text-sm font-semibold"
                    style={{ color: 'var(--color-text)' }}
                  >
                    Administrator
                  </p>
                  <p
                    className="mt-0.5 text-xs"
                    style={{ color: 'var(--color-text-soft)' }}
                  >
                    admin@virteck.com
                  </p>
                </div>

                <div className="p-1.5">
                  <NavLink
                    to="/admin/profile"
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm hover:bg-gray-100"
                    style={{ color: 'var(--color-text)' }}
                  >
                    <UserCircle className="h-4 w-4" />
                    Profile
                  </NavLink>

                  <NavLink
                    to="/admin/settings"
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm hover:bg-gray-100"
                    style={{ color: 'var(--color-text)' }}
                  >
                    <Settings className="h-4 w-4" />
                    Settings
                  </NavLink>

                  <button
                    type="button"
                    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm hover:bg-gray-100"
                    style={{ color: 'var(--color-text)' }}
                  >
                    <LogOut className="h-4 w-4" />
                    Sign out
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile navigation */}
      <nav className="flex gap-1 overflow-x-auto border-t border-gray-200 px-3 py-2 md:hidden">
        {LINKS.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className="flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium"
            style={({ isActive }) => ({
              backgroundColor: isActive
                ? 'var(--color-signal)'
                : 'transparent',
              color: isActive ? '#fff' : 'var(--color-text)',
            })}
          >
            <Icon className="h-3.5 w-3.5" />
            {label}
          </NavLink>
        ))}
      </nav>
    </header>
  )
}

