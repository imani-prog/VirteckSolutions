// src/components/Header.jsx
import { useEffect, useRef, useState } from 'react'
import { Menu, Search, ShoppingCart, User, X } from 'lucide-react'
import Logo from '../assets/Logo.png'
import { Link, useLocation, useNavigate } from 'react-router-dom'

const NAV = [
  { label: 'Home', href: '/' },
  { label: 'Shop', href: '/shop' },
  { label: 'Deals', href: '/deals' },
  { label: 'About Us', href: '/about' },
  { label: 'Contact', href: '/contact' },
]

export default function Header() {
  const [open, setOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [query, setQuery] = useState('')
  const location = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    setOpen(false)
    setSearchOpen(false)
  }, [location.pathname])

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  const handleSearchSubmit = (e) => {
    e.preventDefault()
    const q = query.trim()
    navigate(q ? `/shop?q=${encodeURIComponent(q)}` : '/shop')
    setSearchOpen(false)
  }

  return (
    <header
      className="sticky top-0 z-[70] bg-white shadow-md transition-colors"
      style={{
        backgroundColor: 'var(--color-paper-raised)',
        borderColor: 'var(--color-line-soft)',
      }}
    >
      <div className="ml-0 flex items-center justify-between gap-3 px-5 py-3 sm:gap-6 sm:py-4 md:ml-57">
        <Link to="/" className="flex shrink-0 items-center gap-2.5">
          <img src={Logo} alt="Virteck Solutions" className="h-11 w-11 object-contain sm:h-14 sm:w-14" />
        </Link>

        {/* Right cluster */}
        <div className="ml-auto flex items-center gap-1.5 sm:gap-3">
          {/* Desktop nav */}
          <nav className="hidden items-center gap-8 md:flex md:mr-5">
            {NAV.map((item) => (
              <Link
                key={item.href}
                to={item.href}
                className="font-semibold transition-colors hover:text-orange-400"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Desktop search — always-visible input */}
          <form onSubmit={handleSearchSubmit} className="hidden md:block">
            <div
              className="flex items-center gap-2 rounded-full border px-3.5 py-2 border-gray-300 outline-none focus-within:border-orange-500"
              
            >
              <Search className="h-4 w-4 shrink-0" style={{ color: 'var(--color-text-soft)' }} />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search products…"
                className="w-40 bg-transparent text-sm outline-none placeholder:text-current lg:w-56"
                style={{ color: 'var(--color-text)' }}
              />
            </div>
          </form>

          {/* Mobile search toggle */}
          <button
            type="button"
            onClick={() => setSearchOpen((v) => !v)}
            aria-expanded={searchOpen}
            aria-controls="mobile-search"
            aria-label={searchOpen ? 'Close search' : 'Open search'}
            className="flex h-10 w-10 items-center justify-center rounded-md md:hidden"
            style={{ color: 'var(--color-text)' }}
          >
            {searchOpen ? <X className="h-5 w-5" /> : <Search className="h-5 w-5" />}
          </button>

          {/* Account — visible on all screen sizes */}
          <IconPopover label="Account" icon={<User className="h-5 w-5" />}>
            Account sign-in is coming soon. For now, orders are handled directly on WhatsApp.
          </IconPopover>

          {/* Cart — visible on all screen sizes */}
          <IconPopover label="Cart" icon={<ShoppingCart className="h-5 w-5" />}>
            Online cart & checkout are coming soon. For now, tap "Order on WhatsApp" on any product.
          </IconPopover>

          {/* Mobile menu toggle */}
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? 'Close menu' : 'Open menu'}
            className="flex h-10 w-10 items-center justify-center rounded-md border md:hidden"
            style={{ borderColor: 'var(--color-line-soft)', color: 'var(--color-text)' }}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile search panel */}
      <div
        id="mobile-search"
        className={`overflow-hidden border-t transition-[max-height] duration-300 ease-in-out md:hidden ${
          searchOpen ? 'max-h-20' : 'max-h-0 border-transparent'
        }`}
        style={{ borderColor: searchOpen ? 'var(--color-line-soft)' : 'transparent' }}
      >
        <form onSubmit={handleSearchSubmit} className="px-5 py-3">
          <div
            className="flex items-center gap-2 rounded-full border px-3.5 py-2.5 focus-within:border-orange-500!"
            style={{ borderColor: 'var(--color-line-soft)' }}
          >
            <Search className="h-4 w-4 shrink-0" style={{ color: 'var(--color-text-soft)' }} />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search products…"
              autoFocus={searchOpen}
              className="w-full bg-transparent text-sm outline-none"
              style={{ color: 'var(--color-text)' }}
            />
          </div>
        </form>
      </div>

      {/* Mobile nav panel */}
      <div
        id="mobile-nav"
        className={`overflow-hidden border-t transition-[max-height] duration-300 ease-in-out md:hidden ${
          open ? 'max-h-80' : 'max-h-0 border-transparent'
        }`}
        style={{ borderColor: open ? 'var(--color-line-soft)' : 'transparent' }}
      >
        <nav className="flex flex-col px-5 py-2">
          {NAV.map((item) => (
            <Link
              key={item.href}
              to={item.href}
              className="py-3 text-base font-semibold transition-colors hover:text-orange-400"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  )
}

/** Small icon button that reveals a short message on click/focus — used for
 * Account/Cart before those flows exist. Closes on blur (click elsewhere,
 * tab away) so it never gets stuck open. */
function IconPopover({ icon, label, children }) {
  const [open, setOpen] = useState(false)
  const wrapperRef = useRef(null)

  return (
    <div
      ref={wrapperRef}
      className="relative"
      onBlur={(e) => {
        if (!wrapperRef.current?.contains(e.relatedTarget)) setOpen(false)
      }}
    >
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={label}
        className="flex h-10 w-10 items-center justify-center rounded-md"
        style={{ color: 'var(--color-text)' }}
      >
        {icon}
      </button>

      {open && (
        <div
          className="absolute right-0 top-12 z-10 w-56 rounded-lg border p-3 text-xs shadow-lg"
          style={{
            borderColor: 'var(--color-line-soft)',
            backgroundColor: 'var(--color-paper-raised)',
            color: 'var(--color-text-soft)',
          }}
        >
          {children}
        </div>
      )}
    </div>
  )
}