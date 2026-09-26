import { NavLink, useNavigate } from 'react-router-dom'
import {
  Bell,
  Search,
  Settings,
  UserCircle,
  LogOut,
  ChevronDown,
  ChevronRight,
  Package,
  Tags,
  ClipboardList,
  AlertTriangle,
  CheckCircle2,
  Clock3,
  X,
  CircleUserRound,
  User,
} from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { getProducts, getOrders, getCategories } from './adminStore'

/* ------------------------------------------------------------
 * AdminSearchBox
 * ------------------------------------------------------------
 * Mirrors the storefront Header's SearchBox: ONE input, always
 * rendered. Suggestions expand directly beneath it on focus —
 * there is never a second input or a separate floating search
 * bar. The parent decides whether this gets shown inline
 * (desktop) or inside a toggled panel (mobile) — the component
 * itself never changes shape.
 * ------------------------------------------------------------ */
function AdminSearchBox({
  inputId,
  searchQuery,
  setSearchQuery,
  searchResults,
  onSelectResult,
  onQuickAccess,
  autoFocus = false,
  className = '',
}) {
  const [focused, setFocused] = useState(false)
  const boxRef = useRef(null)

  const hasQuery = searchQuery.trim().length > 0
  const showDropdown = focused

  const handleKeyDown = (event) => {
    if (event.key === 'Escape') {
      setSearchQuery('')
      event.currentTarget.blur()
    }
    if (event.key === 'Enter' && searchResults.length > 0) {
      onSelectResult(searchResults[0])
    }
  }

  return (
    <div
      ref={boxRef}
      className={`relative min-w-0 ${className}`}
      onBlur={(event) => {
        if (!boxRef.current?.contains(event.relatedTarget)) {
          setFocused(false)
        }
      }}
    >
      <div
        className="flex h-8 items-center gap-2 rounded-md border border-gray-200 px-3 transition-colors focus-within:border-orange-500"
        style={{ backgroundColor: 'var(--color-paper-raised)' }}
      >
        <Search className="h-3.5 w-3.5 shrink-0 text-gray-400" />

        <input
          id={inputId}
          type="search"
          value={searchQuery}
          onChange={(event) => setSearchQuery(event.target.value)}
          onFocus={() => setFocused(true)}
          onKeyDown={handleKeyDown}
          placeholder="Search products, orders..."
          autoFocus={autoFocus}
          autoComplete="off"
          className="w-full min-w-0 flex-1 bg-transparent text-xs outline-none placeholder:text-gray-400"
          style={{ color: 'var(--color-text)' }}
        />

        {hasQuery ? (
          <button
            type="button"
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => setSearchQuery('')}
            className="shrink-0 text-gray-400 hover:text-gray-700"
            aria-label="Clear search"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        ) : (
          <kbd className="hidden shrink-0 rounded border border-gray-200 bg-gray-50 px-1.5 py-0.5 text-[9px] font-medium text-gray-400 md:block">
            Ctrl K
          </kbd>
        )}
      </div>

      {showDropdown && (
        <div
          className="absolute left-0 right-0 top-[calc(100%+0.5rem)] z-50 overflow-hidden rounded-lg border border-gray-200 shadow-xl"
          style={{ backgroundColor: 'var(--color-paper-raised)' }}
        >
          {hasQuery ? (
            <div className="max-h-80 overflow-y-auto p-1">
              {searchResults.length > 0 ? (
                searchResults.map((item) => {
                  const Icon = item.icon
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onMouseDown={(event) => event.preventDefault()}
                      onClick={() => onSelectResult(item)}
                      className="flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-left transition-colors hover:bg-gray-50"
                    >
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-gray-100">
                        <Icon className="h-3.5 w-3.5 text-gray-500" />
                      </span>

                      <span className="min-w-0 flex-1">
                        <span
                          className="block truncate text-xs font-medium"
                          style={{ color: 'var(--color-text)' }}
                        >
                          {item.label}
                        </span>
                        <span className="mt-0.5 block truncate text-[10px] text-gray-400">
                          {item.secondary}
                        </span>
                      </span>

                      <span className="shrink-0 text-[9px] uppercase tracking-wide text-gray-400">
                        {item.type}
                      </span>

                      <ChevronRight className="h-3.5 w-3.5 shrink-0 text-gray-300" />
                    </button>
                  )
                })
              ) : (
                <div className="px-3 py-8 text-center">
                  <Search className="mx-auto mb-2 h-5 w-5 text-gray-300" />
                  <p className="text-xs font-medium text-gray-600">No results found</p>
                  <p className="mt-0.5 text-[10px] text-gray-400">
                    Try a product, order or category name
                  </p>
                </div>
              )}
            </div>
          ) : (
            <div className="p-2">
              <p className="px-2 pb-1.5 text-[9px] font-semibold uppercase tracking-wider text-gray-400">
                Quick access
              </p>

              <div className="grid grid-cols-3 gap-1">
                <button
                  type="button"
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => onQuickAccess('/admin/products')}
                  className="flex flex-col items-center gap-1.5 rounded-md px-2 py-2.5 text-[10px] text-gray-600 hover:bg-gray-50"
                >
                  <Package className="h-4 w-4" />
                  Products
                </button>

                <button
                  type="button"
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => onQuickAccess('/admin/orders')}
                  className="flex flex-col items-center gap-1.5 rounded-md px-2 py-2.5 text-[10px] text-gray-600 hover:bg-gray-50"
                >
                  <ClipboardList className="h-4 w-4" />
                  Orders
                </button>

                <button
                  type="button"
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => onQuickAccess('/admin/categories')}
                  className="flex flex-col items-center gap-1.5 rounded-md px-2 py-2.5 text-[10px] text-gray-600 hover:bg-gray-50"
                >
                  <Tags className="h-4 w-4" />
                  Categories
                </button>
              </div>

              <div className="mt-2 border-t border-gray-100 px-2 pt-2">
                <p className="text-[9px] text-gray-400">
                  Press{' '}
                  <kbd className="rounded border border-gray-200 px-1 py-0.5">Enter</kbd> to open
                  the first result
                </p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default function AdminTopbar() {
  const navigate = useNavigate()

  const [profileOpen, setProfileOpen] = useState(false)
  const [notificationOpen, setNotificationOpen] = useState(false)
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')

  const notificationRef = useRef(null)
  const profileRef = useRef(null)

  const products = getProducts()
  const orders = getOrders()
  const categories = getCategories()

  /*
   * ------------------------------------------------------------
   * Search data
   * ------------------------------------------------------------
   */
  const searchableItems = useMemo(() => {
    const productItems = products.map((product) => ({
      id: `product-${product.id}`,
      type: 'product',
      label: product.name || 'Unnamed product',
      secondary: product.category || product.brand || 'Product',
      searchText: [product.name, product.brand, product.category, ...(product.specs || [])]
        .filter(Boolean)
        .join(' ')
        .toLowerCase(),
      icon: Package,
      path: '/admin/products',
    }))

    const orderItems = orders.map((order) => {
      const orderNumber = order.orderNumber || order.orderId || order.id || 'Order'
      const customer = order.customerName || order.customer?.name || order.customer || 'Customer'

      return {
        id: `order-${order.id}`,
        type: 'order',
        label: String(orderNumber),
        secondary: String(customer),
        searchText: [orderNumber, customer, order.status, order.paymentStatus, order.phone, order.email]
          .filter(Boolean)
          .join(' ')
          .toLowerCase(),
        icon: ClipboardList,
        path: '/admin/orders',
      }
    })

    const categoryItems = categories.map((category) => {
      const categoryName = typeof category === 'string' ? category : category.name || 'Unnamed category'

      return {
        id: `category-${category.id || categoryName}`,
        type: 'category',
        label: categoryName,
        secondary: 'Category',
        searchText: categoryName.toLowerCase(),
        icon: Tags,
        path: '/admin/categories',
      }
    })

    return [...productItems, ...orderItems, ...categoryItems]
  }, [products, orders, categories])

  const searchResults = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    if (!query) return []

    const terms = query.split(/\s+/).filter(Boolean)

    return searchableItems
      .filter((item) => terms.every((term) => item.searchText.includes(term)))
      .slice(0, 8)
  }, [searchQuery, searchableItems])

  /*
   * ------------------------------------------------------------
   * Notifications
   * ------------------------------------------------------------
   */
  const lowStockProducts = useMemo(() => {
    return products.filter((product) => {
      const stock = product.stock ?? product.quantity ?? product.inventory
      return typeof stock === 'number' && stock > 0 && stock <= 5
    })
  }, [products])

  const outOfStockProducts = useMemo(() => {
    return products.filter((product) => {
      const stock = product.stock ?? product.quantity ?? product.inventory
      return typeof stock === 'number' && stock <= 0
    })
  }, [products])

  const pendingOrders = useMemo(() => {
    return orders.filter((order) => {
      const status = String(order.status || order.orderStatus || '').toLowerCase()
      return ['pending', 'processing', 'unfulfilled'].includes(status)
    })
  }, [orders])

  const notifications = useMemo(() => {
    const items = []

    if (pendingOrders.length > 0) {
      items.push({
        id: 'pending-orders',
        icon: Clock3,
        title: `${pendingOrders.length} order${pendingOrders.length === 1 ? '' : 's'} need attention`,
        detail: 'Review pending orders',
        path: '/admin/orders',
        priority: 'normal',
      })
    }

    if (outOfStockProducts.length > 0) {
      items.push({
        id: 'out-of-stock',
        icon: AlertTriangle,
        title: `${outOfStockProducts.length} product${outOfStockProducts.length === 1 ? '' : 's'} out of stock`,
        detail: 'Update inventory',
        path: '/admin/products',
        priority: 'high',
      })
    }

    if (lowStockProducts.length > 0) {
      items.push({
        id: 'low-stock',
        icon: AlertTriangle,
        title: `${lowStockProducts.length} low-stock product${lowStockProducts.length === 1 ? '' : 's'}`,
        detail: 'Check inventory levels',
        path: '/admin/products',
        priority: 'normal',
      })
    }

    if (products.length === 0) {
      items.push({
        id: 'empty-products',
        icon: Package,
        title: 'Your product catalog is empty',
        detail: 'Add your first product',
        path: '/admin/products',
        priority: 'high',
      })
    }

    if (items.length === 0) {
      items.push({
        id: 'all-clear',
        icon: CheckCircle2,
        title: 'Everything looks good',
        detail: 'No new notifications',
        path: null,
        priority: 'normal',
      })
    }

    return items.slice(0, 6)
  }, [pendingOrders, lowStockProducts, outOfStockProducts, products.length])

  const notificationCount = notifications.filter((n) => n.id !== 'all-clear').length

  /*
   * ------------------------------------------------------------
   * Close dropdowns when clicking outside
   * ------------------------------------------------------------
   */
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (notificationRef.current && !notificationRef.current.contains(event.target)) {
        setNotificationOpen(false)
      }
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setProfileOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  /*
   * ------------------------------------------------------------
   * Keyboard shortcuts
   * ------------------------------------------------------------
   */
  useEffect(() => {
    const handleKeyDown = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setMobileSearchOpen(true)
        setTimeout(() => document.getElementById('admin-topbar-search')?.focus(), 0)
      }

      if (event.key === 'Escape') {
        setNotificationOpen(false)
        setProfileOpen(false)
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [])

  /*
   * ------------------------------------------------------------
   * Search helpers
   * ------------------------------------------------------------
   */
  const handleSearchResult = (item) => {
    setSearchQuery('')
    setMobileSearchOpen(false)
    navigate(item.path)
  }

  const handleQuickAccess = (path) => {
    setSearchQuery('')
    setMobileSearchOpen(false)
    navigate(path)
  }

  const handleNotificationClick = (notification) => {
    if (!notification.path) return
    setNotificationOpen(false)
    navigate(notification.path)
  }

  return (
    <header
      className="sticky top-0 z-30 border-b border-gray-200 shadow-sm"
      style={{ backgroundColor: 'var(--color-paper-raised)' }}
    >
      {/* Main navbar */}
      <div className="flex h-14 items-center justify-between gap-3 px-3 sm:px-4">
        <div className="flex-1" />

        {/* Right-side actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Desktop search — always-visible input, same pattern as the storefront Header */}
          <AdminSearchBox
            inputId="admin-topbar-search"
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            searchResults={searchResults}
            onSelectResult={handleSearchResult}
            onQuickAccess={handleQuickAccess}
            className="hidden sm:block sm:w-48 md:w-56"
          />

          {/* Mobile search toggle */}
          <button
            type="button"
            onClick={() => setMobileSearchOpen((v) => !v)}
            aria-expanded={mobileSearchOpen}
            aria-controls="admin-mobile-search"
            aria-label={mobileSearchOpen ? 'Close search' : 'Open search'}
            className="flex h-8 w-8 items-center justify-center rounded-md transition-colors hover:bg-gray-100 sm:hidden"
            style={{ color: 'var(--color-text-soft)' }}
          >
            {mobileSearchOpen ? <X className="h-4 w-4" /> : <Search className="h-4 w-4" />}
          </button>

          {/* Notifications */}
          <div ref={notificationRef} className="relative">
            <button
              type="button"
              onClick={() => {
                setNotificationOpen((open) => !open)
                setProfileOpen(false)
              }}
              className="relative flex h-8 w-8 items-center justify-center rounded-md transition-colors hover:bg-gray-100"
              style={{ color: 'var(--color-text-soft)' }}
              aria-label="Notifications"
              aria-expanded={notificationOpen}
            >
              <Bell className="h-4 w-4" />

              {notificationCount > 0 && (
                <span
                  className="absolute right-0.5 top-0.5 flex h-3.5 min-w-3.5 items-center justify-center rounded-full px-0.5 text-[8px] font-bold text-white"
                  style={{ backgroundColor: 'var(--color-signal)' }}
                >
                  {notificationCount > 9 ? '9+' : notificationCount}
                </span>
              )}
            </button>

            {notificationOpen && (
              <div
                className="absolute right-0 top-full z-50 mt-2 w-[calc(100vw-1.5rem)] max-w-sm overflow-hidden rounded-lg border border-gray-200 shadow-xl sm:w-80"
                style={{ backgroundColor: 'var(--color-paper-raised)' }}
              >
                <div className="flex items-center justify-between border-b border-gray-200 px-3 py-2.5">
                  <div>
                    <h3 className="text-xs font-semibold" style={{ color: 'var(--color-text)' }}>
                      Notifications
                    </h3>
                    <p className="mt-0.5 text-[10px] text-gray-400">
                      {notificationCount > 0
                        ? `${notificationCount} item${notificationCount === 1 ? '' : 's'} need attention`
                        : 'You are all caught up'}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setNotificationOpen(false)}
                    className="flex h-6 w-6 items-center justify-center rounded-md text-gray-400 hover:bg-gray-100 hover:text-gray-600"
                    aria-label="Close notifications"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="max-h-80 overflow-y-auto p-1">
                  {notifications.map((notification) => {
                    const Icon = notification.icon
                    return (
                      <button
                        key={notification.id}
                        type="button"
                        disabled={!notification.path}
                        onClick={() => handleNotificationClick(notification)}
                        className={`flex w-full items-start gap-2.5 rounded-md px-2.5 py-2.5 text-left transition-colors ${
                          notification.path ? 'hover:bg-gray-50' : 'cursor-default'
                        }`}
                      >
                        <span
                          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md ${
                            notification.priority === 'high'
                              ? 'bg-red-50 text-red-600'
                              : 'bg-orange-50 text-orange-600'
                          }`}
                        >
                          <Icon className="h-3.5 w-3.5" />
                        </span>

                        <span className="min-w-0 flex-1">
                          <span className="block text-xs font-medium" style={{ color: 'var(--color-text)' }}>
                            {notification.title}
                          </span>
                          <span className="mt-0.5 block text-[10px] text-gray-400">
                            {notification.detail}
                          </span>
                        </span>

                        {notification.path && (
                          <ChevronRight className="mt-1 h-3.5 w-3.5 shrink-0 text-gray-300" />
                        )}
                      </button>
                    )
                  })}
                </div>

                {notificationCount > 0 && (
                  <div className="border-t border-gray-200 px-3 py-2">
                    <button
                      type="button"
                      onClick={() => {
                        setNotificationOpen(false)
                        navigate('/admin/orders')
                      }}
                      className="text-[10px] font-medium text-orange-600 hover:underline"
                    >
                      Review admin activity
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Settings */}
          <NavLink
            to="/admin/settings"
            className="hidden h-8 w-8 items-center justify-center transition-colors  sm:flex"
            style={{ color: 'var(--color-text-soft)' }}
            aria-label="Settings"
          >
            <Settings className="h-4 w-4" />
          </NavLink>

          {/* Admin profile */}
          <div ref={profileRef} className="relative">
            <button
              type="button"
              onClick={() => {
                setProfileOpen((open) => !open)
                setNotificationOpen(false)
              }}
              className="flex items-center gap-1.5 px-1.5 py-1 transition-colors "
              aria-expanded={profileOpen}
            >
           

              <div className="hidden text-center items-center gap-0.5 sm:flex sm:flex-col">
                <User className="h-4 w-4" />
                <p className="text-xs font-semibold leading-tight" style={{ color: 'var(--color-text)' }}>
                  
                  Admin
                </p>
                <p className="text-[10px] leading-tight" style={{ color: 'var(--color-text-soft)' }}>
                  virteck.com
                </p>
              </div>

              <ChevronDown
                className={`hidden h-3 w-3 transition-transform lg:block ${profileOpen ? 'rotate-180' : ''}`}
                style={{ color: 'var(--color-text-soft)' }}
              />
            </button>

            {profileOpen && (
              <div
                className="absolute right-0 top-full z-50 mt-2 w-48 overflow-hidden rounded-lg border border-gray-200 shadow-xl"
                style={{ backgroundColor: 'var(--color-paper-raised)' }}
              >
                <div className="border-b border-gray-200 px-3 py-2.5">
                  <p className="text-xs font-semibold" style={{ color: 'var(--color-text)' }}>
                    Administrator
                  </p>
                  <p className="mt-0.5 text-[10px]" style={{ color: 'var(--color-text-soft)' }}>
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
            )}
          </div>
        </div>
      </div>

      {/* Mobile search panel — same input component, just toggled into view like Header's mobile panel */}
      <div
        id="admin-mobile-search"
        className={`overflow-visible border-t transition-[max-height] duration-300 ease-in-out sm:hidden ${
          mobileSearchOpen ? 'max-h-96' : 'max-h-0 overflow-hidden border-transparent'
        }`}
        style={{ borderColor: mobileSearchOpen ? 'var(--color-line-soft, #e5e7eb)' : 'transparent' }}
      >
        <div className="px-3 py-2">
          <AdminSearchBox
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            searchResults={searchResults}
            onSelectResult={handleSearchResult}
            onQuickAccess={handleQuickAccess}
            autoFocus={mobileSearchOpen}
            className="w-full"
          />
        </div>
      </div>
    </header>
  )
}