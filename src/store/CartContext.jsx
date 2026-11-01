import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import {
  clearCartItems,
  getCartItems,
  getCustomerSession,
  hydrateCartItems,
  mergeGuestCart,
  saveCartItems,
} from './customerStore'

const CartContext = createContext(null)

export function CartProvider({ children }) {
  const [customer, setCustomer] = useState(() => getCustomerSession())
  const [items, setItems] = useState(() => hydrateCartItems(getCartItems(getCustomerSession()?.id)))
  const [cartOwnerId, setCartOwnerId] = useState(() => getCustomerSession()?.id || null)

  useEffect(() => {
    const syncCustomer = () => {
      const nextCustomer = getCustomerSession()
      const nextOwnerId = nextCustomer?.id || null
      setCustomer(nextCustomer)
      setCartOwnerId(nextOwnerId)
      setItems(hydrateCartItems(nextCustomer ? mergeGuestCart(nextCustomer.id) : getCartItems()))
    }
    window.addEventListener('virteck:customer-session', syncCustomer)
    window.addEventListener('storage', syncCustomer)
    return () => {
      window.removeEventListener('virteck:customer-session', syncCustomer)
      window.removeEventListener('storage', syncCustomer)
    }
  }, [])

  useEffect(() => {
    saveCartItems(items.map(({ product, ...item }) => item), cartOwnerId)
  }, [cartOwnerId, items])

  const cartCount = items.reduce((total, item) => total + item.quantity, 0)
  const subtotal = items.reduce((total, item) => total + item.product.price * item.quantity, 0)

  const addToCart = (product, quantity = 1) => {
    setItems((current) => {
      const existing = current.find((item) => item.productId === product.id)
      if (existing) return current.map((item) => item.productId === product.id ? { ...item, product, quantity: Math.min(99, item.quantity + quantity) } : item)
      return [...current, { productId: product.id, quantity: Math.min(99, Math.max(1, quantity)), addedAt: new Date().toISOString(), product }]
    })
  }

  const updateQuantity = (productId, quantity) => {
    const nextQuantity = Math.max(0, Math.min(99, Number(quantity) || 0))
    setItems((current) => nextQuantity === 0 ? current.filter((item) => item.productId !== productId) : current.map((item) => item.productId === productId ? { ...item, quantity: nextQuantity } : item))
  }

  const removeFromCart = (productId) => updateQuantity(productId, 0)
  const clearCart = () => {
    clearCartItems(cartOwnerId)
    setItems([])
  }

  const value = useMemo(() => ({
    items, cartCount, subtotal, customer, addToCart, updateQuantity, removeFromCart, clearCart,
  }), [items, cartCount, subtotal, customer])

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const context = useContext(CartContext)
  if (!context) throw new Error('useCart must be used inside CartProvider')
  return context
}

export function notifyCustomerSessionChanged() {
  window.dispatchEvent(new Event('virteck:customer-session'))
}
