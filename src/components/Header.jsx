// src/components/Header.jsx
import { useEffect, useMemo, useRef, useState } from 'react'
import { LogOut, Menu, Search, ShoppingCart, User, X } from 'lucide-react'
import Logo from '../assets/Logo.png'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { isPublicProduct } from '../data/products'
import { getProducts } from '../admin/adminStore'
import { useCart } from '../store/CartContext'
import CartDrawer from './CartDrawer'
import { getCustomerSession } from '../store/customerStore'
import { logoutCustomer } from '../store/customerAuth'
import { notifyCustomerSessionChanged } from '../store/CartContext'

const NAV = [
  { label: 'Home', href: '/' },
  { label: 'Shop', href: '/shop' },
  { label: 'Deals', href: '/deals' },
  { label: 'About Us', href: '/about' },
  { label: 'Contact', href: '/contact' },
]

const RECENT_SEARCHES_KEY = 'virteck-recent-searches'

export default function Header() {
  const [open, setOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [recentSearches, setRecentSearches] = useState([])
  const [cartOpen, setCartOpen] = useState(false)
  const [accountOpen, setAccountOpen] = useState(false)
  const [products, setProducts] = useState(() => getProducts().filter(isPublicProduct))
  const location = useLocation()
  const navigate = useNavigate()
  const { cartCount } = useCart()
  const customer = getCustomerSession()

  useEffect(() => {
    setOpen(false)
    setSearchOpen(false)
  }, [location.pathname])

  useEffect(() => {
    setProducts(getProducts().filter(isPublicProduct))
  }, [location.pathname])

  useEffect(() => {
    document.body.style.overflow = open || cartOpen ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [cartOpen, open])

  useEffect(() => {
    try {
      const storedSearches = JSON.parse(localStorage.getItem(RECENT_SEARCHES_KEY) || '[]')
      if (Array.isArray(storedSearches)) setRecentSearches(storedSearches.slice(0, 5))
    } catch {
      setRecentSearches([])
    }
  }, [])

  const saveRecentSearch = (value) => {
    const normalized = value.trim()
    if (!normalized) return
    const nextSearches = [normalized, ...recentSearches.filter((item) => item.toLowerCase() !== normalized.toLowerCase())].slice(0, 5)
    setRecentSearches(nextSearches)
    try {
      localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(nextSearches))
    } catch {
      // Continue without persistence when browser storage is unavailable.
    }
  }

  const searchFor = (value) => {
    const q = value.trim()
    saveRecentSearch(q)
    setQuery(q)
    navigate(q ? `/shop?q=${encodeURIComponent(q)}` : '/shop')
    setSearchOpen(false)
  }

  const handleSearchSubmit = (e) => {
    e.preventDefault()
    searchFor(query)
  }

  return (
    <header
      className="sticky top-0 z-70 bg-white shadow-md transition-colors"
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
                className="font-semibold transition-colors accent-hover-text"
                style={{
                  color: location.pathname === item.href || (item.href !== '/' && location.pathname.startsWith(item.href))
                    ? 'var(--color-signal)'
                    : 'var(--)',
                }}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Desktop search — always-visible input */}
          <form onSubmit={handleSearchSubmit} className="hidden md:block">
            <div
              className="flex items-center gap-2 rounded-full border px-3.5 py-2 border-gray-300 outline-none accent-focus-within"
              
            >
              <SearchBox
                products={products}
                query={query}
                setQuery={setQuery}
                recentSearches={recentSearches}
                setRecentSearches={setRecentSearches}
                onSelectSearch={searchFor}
                onSubmit={handleSearchSubmit}
                className="w-40 lg:w-56"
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
          <div className="relative">
            <button type="button" onClick={() => setAccountOpen((current) => !current)} aria-expanded={accountOpen} aria-label="Customer account" className="flex h-10 items-center gap-1.5 rounded-md px-2 accent-hover-text">
              <User className="h-5 w-5" />
              {customer && <span className="hidden max-w-24 truncate text-xs font-medium sm:block">{customer.name.split(' ')[0]}</span>}
            </button>
            {accountOpen && <div className="absolute right-0 top-full z-50 mt-2 w-56 overflow-hidden rounded-lg border border-gray-200 bg-white shadow-xl">
              {customer ? <><div className="border-b border-gray-100 px-3 py-3"><p className="text-xs font-semibold">{customer.name}</p><p className="mt-1 truncate text-[11px] text-gray-500">{customer.email}</p></div><div className="p-1"><Link to="/customer/profile" onClick={() => setAccountOpen(false)} className="block rounded-md px-2.5 py-2 text-xs hover:bg-gray-50">My account</Link><Link to="/customer/wishlist" onClick={() => setAccountOpen(false)} className="block rounded-md px-2.5 py-2 text-xs hover:bg-gray-50">Wishlist</Link><Link to="/cart" onClick={() => setAccountOpen(false)} className="block rounded-md px-2.5 py-2 text-xs hover:bg-gray-50">My cart ({cartCount})</Link><button type="button" onClick={() => { logoutCustomer(); notifyCustomerSessionChanged(); setAccountOpen(false) }} className="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-left text-xs text-red-600 hover:bg-red-50"><LogOut className="h-3.5 w-3.5" /> Sign out</button></div></> : <div className="p-3"><p className="text-xs font-semibold">Shop with an account</p><p className="mt-1 text-[11px] leading-4 text-gray-500">Save your cart and get a more personal experience.</p><div className="mt-3 flex gap-2"><Link to="/customer/login" onClick={() => setAccountOpen(false)} className="flex-1 rounded-md border border-gray-200 px-2 py-2 text-center text-[11px] font-medium">Sign in</Link><Link to="/customer/register" onClick={() => setAccountOpen(false)} className="flex-1 rounded-md px-2 py-2 text-center text-[11px] font-medium text-white accent-bg">Register</Link></div></div>}
            </div>}
          </div>

          {/* Cart — visible on all screen sizes */}
          <button type="button" onClick={() => setCartOpen(true)} aria-label={`Cart with ${cartCount} items`} className="relative flex h-10 w-10 items-center justify-center rounded-md accent-hover-text">
            <ShoppingCart className="h-5 w-5" />
            {cartCount > 0 && <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[9px] font-bold text-white accent-bg">{cartCount > 99 ? '99+' : cartCount}</span>}
          </button>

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
        <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
      </div>

      {/* Mobile search panel */}
      <div
        id="mobile-search"
        className={`border-t transition-[max-height] duration-300 ease-in-out md:hidden ${
          searchOpen ? 'max-h-96 overflow-visible' : 'max-h-0 overflow-hidden border-transparent'
        }`}
        style={{ borderColor: searchOpen ? 'var(--color-line-soft)' : 'transparent' }}
      >
        <form onSubmit={handleSearchSubmit} className="px-5 py-3">
          <div
            className="flex items-center gap-2 rounded-full border px-3.5 py-2.5 accent-focus-within!"
            style={{ borderColor: 'var(--color-line-soft)' }}
          >
            <SearchBox
              products={products}
              query={query}
              setQuery={setQuery}
              recentSearches={recentSearches}
              setRecentSearches={setRecentSearches}
              onSelectSearch={searchFor}
              onSubmit={handleSearchSubmit}
              autoFocus={searchOpen}
              className="w-full"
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
              className="py-3 text-base font-semibold transition-colors accent-hover-text"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  )
}

function SearchBox({ products, query, setQuery, recentSearches, setRecentSearches, onSelectSearch, className = '', autoFocus = false }) {
  const [focused, setFocused] = useState(false)
  const boxRef = useRef(null)
  const normalizedQuery = query.trim().toLowerCase()
  const suggestions = useMemo(() => {
    if (!normalizedQuery) return []
    return products
      .filter((product) => `${product.brand} ${product.name} ${product.category}`.toLowerCase().includes(normalizedQuery))
      .slice(0, 5)
  }, [normalizedQuery, products])
  const showRecent = focused && !normalizedQuery && recentSearches.length > 0
  const showSuggestions = focused && suggestions.length > 0

  const clearRecentSearches = () => {
    setRecentSearches([])
    try {
      localStorage.removeItem(RECENT_SEARCHES_KEY)
    } catch {
      // Continue without persistence when browser storage is unavailable.
    }
  }

  return (
    <div
      ref={boxRef}
      className={`relative min-w-0 flex-1 ${className}`}
      onBlur={(event) => {
        if (!boxRef.current?.contains(event.relatedTarget)) setFocused(false)
      }}
    >
      <input
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        onFocus={() => setFocused(true)}
        placeholder="Search products…"
        autoFocus={autoFocus}
        className="w-full bg-transparent text-sm outline-none placeholder:text-current"
        style={{ color: 'var(--color-text)' }}
      />

      {(showRecent || showSuggestions) && (
        <div className="absolute left-0 right-0 top-[calc(100%+0.75rem)] z-90 overflow-hidden rounded-xl border bg-white p-1.5 shadow-xl md:min-w-72" style={{ borderColor: 'var(--color-line-soft)' }}>
          {showSuggestions && suggestions.map((product) => (
            <button
              key={product.id}
              type="button"
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => onSelectSearch(product.name)}
              className="flex w-full items-start gap-2 rounded-lg px-3 py-2 text-left transition-colors accent-hover-soft-bg"
            >
              <Search className="mt-0.5 h-3.5 w-3.5 shrink-0 accent-text" />
              <span className="min-w-0">
                <span className="block truncate text-sm font-medium">{product.name}</span>
                <span className="block text-xs text-gray-500">{product.brand} · {product.category}</span>
              </span>
            </button>
          ))}

          {showRecent && (
            <>
              <div className="flex items-center justify-between px-3 py-2 text-[0.65rem] font-semibold uppercase tracking-wide text-gray-500">
                Recent searches
                <button type="button" onMouseDown={(event) => event.preventDefault()} onClick={clearRecentSearches} className="normal-case tracking-normal accent-text accent-hover-text">
                  Clear
                </button>
              </div>
              {recentSearches.map((search) => (
                <button
                  key={search}
                  type="button"
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => onSelectSearch(search)}
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm transition-colors accent-hover-soft-bg"
                >
                  <Search className="h-3.5 w-3.5 text-gray-400" />
                  {search}
                </button>
              ))}
            </>
          )}
        </div>
      )}
    </div>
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