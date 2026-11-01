import { getProducts } from '../admin/adminStore'
import { isPublicProduct } from '../data/products'

export const CUSTOMER_KEYS = {
  session: 'virteck-customer-session',
  accounts: 'virteck-customer-accounts',
  guestCart: 'virteck-cart-guest',
  cartPrefix: 'virteck-cart-customer-',
  profilePrefix: 'virteck-customer-profile-',
}

function read(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // The store remains usable for the current session when storage is unavailable.
  }
}

export function getCustomerSession() {
  const session = read(CUSTOMER_KEYS.session, null)
  if (session?.expiresAt && session.expiresAt <= Date.now()) {
    clearCustomerSession()
    return null
  }
  return session
}

export function saveCustomerSession(customer) {
  write(CUSTOMER_KEYS.session, customer)
}

export function clearCustomerSession() {
  try { localStorage.removeItem(CUSTOMER_KEYS.session) } catch {}
}

export function getCustomerCartKey(customerId = getCustomerSession()?.id) {
  return customerId ? `${CUSTOMER_KEYS.cartPrefix}${customerId}` : CUSTOMER_KEYS.guestCart
}

export function getCartItems(customerId) {
  const items = read(getCustomerCartKey(customerId), [])
  return Array.isArray(items) ? items : []
}

export function saveCartItems(items, customerId) {
  write(getCustomerCartKey(customerId), items.map((item) => ({
    productId: item.productId,
    quantity: Math.max(1, Math.min(99, Number(item.quantity) || 1)),
    addedAt: item.addedAt || new Date().toISOString(),
  })))
}

export function clearCartItems(customerId) {
  try { localStorage.removeItem(getCustomerCartKey(customerId)) } catch {}
}

export function mergeGuestCart(customerId) {
  if (!customerId) return getCartItems()
  const guestItems = getCartItems(null)
  const customerItems = getCartItems(customerId)
  const merged = [...customerItems]
  guestItems.forEach((guestItem) => {
    const existing = merged.find((item) => item.productId === guestItem.productId)
    if (existing) existing.quantity = Math.min(99, existing.quantity + guestItem.quantity)
    else merged.push(guestItem)
  })
  saveCartItems(merged, customerId)
  clearCartItems(null)
  return merged
}

export function getCustomerAccounts() {
  return read(CUSTOMER_KEYS.accounts, [])
}

export function saveCustomerAccounts(accounts) {
  write(CUSTOMER_KEYS.accounts, accounts)
}

export function getCustomerProfile(customerId = getCustomerSession()?.id) {
  return customerId ? read(`${CUSTOMER_KEYS.profilePrefix}${customerId}`, {}) : {}
}

export function saveCustomerProfile(profile, customerId = getCustomerSession()?.id) {
  if (customerId) write(`${CUSTOMER_KEYS.profilePrefix}${customerId}`, profile)
}

export function getAvailableProducts() {
  return getProducts().filter(isPublicProduct)
}

export function hydrateCartItems(items) {
  const products = getAvailableProducts()
  return items
    .map((item) => {
      const product = products.find((candidate) => candidate.id === item.productId)
      return product ? { ...item, product, quantity: Math.max(1, Math.min(99, Number(item.quantity) || 1)) } : null
    })
    .filter(Boolean)
}
