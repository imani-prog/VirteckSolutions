import { formatKes } from '../config'
import { getFallbackStock, getStockStatus } from './stock'
import { categoryIcon } from '../components/Icons'

export const PRODUCT_STATUS_LABELS = {
  active: 'Active',
  draft: 'Draft',
  archived: 'Archived',
  hidden: 'Hidden',
}

export function getProductStatus(product) {
  return product.status || 'active'
}

export function getCategoryName(category) {
  return typeof category === 'string' ? category : category?.name || ''
}

export function getCategoryId(category) {
  return typeof category === 'string' ? category : category?.id || category?.name
}

export function getCategoryIcon(category) {
  const categoryId = getCategoryId(category)?.toLowerCase() || ''
  const categoryName = getCategoryName(category).toLowerCase()
  if (categoryId.includes('kitchen') || categoryName.includes('kitchen')) return categoryIcon.kitchen
  if (typeof category === 'string') return categoryIcon.accessory
  return categoryIcon[category?.icon] || categoryIcon.accessory
}

export function getProductCategoryName(product, categories) {
  const category = categories.find((item) => getCategoryId(item) === product.category)
  return getCategoryName(category) || product.category || '—'
}

export function getProductTimestamp(product, field = 'updatedAt') {
  const timestamp = new Date(product?.[field] || 0).getTime()
  return Number.isFinite(timestamp) ? timestamp : 0
}

export function formatProductTimestamp(product, field = 'updatedAt') {
  const timestamp = getProductTimestamp(product, field)
  if (!timestamp) return 'Unknown'

  const date = new Date(timestamp)
  const pad = (value) => String(value).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
}

export function formatCompactKes(value) {
  if (value >= 1000000) return `KSh ${(value / 1000000).toFixed(1)}M`
  if (value >= 1000) return `KSh ${(value / 1000).toFixed(1)}K`
  return formatKes(value)
}

export function getInventoryStats(products) {
  return products.reduce((stats, product) => {
    const stock = getFallbackStock(product)
    const stockStatus = getStockStatus(stock)
    const price = Number(product.price) || 0

    stats.units += stock
    stats.value += stock * price
    stats.priceTotal += price
    if (stockStatus === 'in') stats.inStock += 1
    if (stockStatus === 'low') stats.lowStock += 1
    if (stockStatus === 'out') {
      stats.outOfStock += 1
      stats.atRiskValue += price
    }
    return stats
  }, {
    units: 0,
    value: 0,
    priceTotal: 0,
    inStock: 0,
    lowStock: 0,
    outOfStock: 0,
    atRiskValue: 0,
  })
}

export function escapeCsv(value) {
  return `"${String(value ?? '').replaceAll('"', '""')}"`
}
