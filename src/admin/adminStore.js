import { products as seedProducts, categories as seedCategories } from '../data/products'
import { orders as seedOrders } from '../data/orders'

const KEYS = {
  products: 'Virteck-admin-products',
  categories: 'Virteck-admin-categories',
  orders: 'Virteck-admin-orders',
  promotions: 'verteck-admin-promotions',
  inventoryMovements: 'Virteck-admin-inventory-movements',
}

const seedPromotions = [
  { id: 'promo1', title: 'Back to School Sale', discount: 10, startDate: '2026-09-01', endDate: '2026-09-30', active: true },
  { id: 'promo2', title: 'Festive Electronics Deals', discount: 15, startDate: '2026-11-15', endDate: '2026-12-31', active: false },
]

function load(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

function save(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {}
}

function normalizeProduct(product) {
  const createdAt = product.createdAt || product.updatedAt || new Date().toISOString()
  return {
    ...product,
    createdAt,
    updatedAt: product.updatedAt || createdAt,
    stockUpdatedAt: product.stockUpdatedAt || product.updatedAt || createdAt,
  }
}

function normalizeCategory(category) {
  if (typeof category === 'string') {
    const now = new Date().toISOString()
    return { id: category, name: category, status: 'active', createdAt: now, updatedAt: now }
  }

  const createdAt = category.createdAt || category.updatedAt || new Date().toISOString()
  return {
    ...category,
    createdAt,
    updatedAt: category.updatedAt || createdAt,
    status: category.status || 'active',
  }
}

export const getProducts = () => load(KEYS.products, seedProducts).map(normalizeProduct)
export const saveProducts = (list) => save(KEYS.products, list)

export const getCategories = () => load(KEYS.categories, seedCategories).map(normalizeCategory)
export const saveCategories = (list) => save(KEYS.categories, list)

export const getOrders = () => load(KEYS.orders, seedOrders)
export const saveOrders = (list) => save(KEYS.orders, list)

export const getPromotions = () => load(KEYS.promotions, seedPromotions)
export const savePromotions = (list) => save(KEYS.promotions, list)
export const getInventoryMovements = () => load(KEYS.inventoryMovements, [])
export const saveInventoryMovements = (list) => save(KEYS.inventoryMovements, list)