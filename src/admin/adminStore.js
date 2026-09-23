import { products as seedProducts, categories as seedCategories } from '../data/products'

const KEYS = {
  products: 'verteck-admin-products',
  categories: 'verteck-admin-categories',
  orders: 'verteck-admin-orders',
}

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

export const getProducts = () => load(KEYS.products, seedProducts)
export const saveProducts = (list) => save(KEYS.products, list)

export const getCategories = () => load(KEYS.categories, seedCategories)
export const saveCategories = (list) => save(KEYS.categories, list)

export const getOrders = () => load(KEYS.orders, [])
export const saveOrders = (list) => save(KEYS.orders, list)