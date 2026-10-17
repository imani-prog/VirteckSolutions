export function getStock(product) {
  const stock = product.stock ?? product.quantity ?? product.inventory
  if (stock === '' || stock === null || stock === undefined) return null
  const numericStock = Number(stock)
  return Number.isFinite(numericStock) ? numericStock : null
}

export function getStockStatus(stock) {
  if (stock === null) return null
  if (stock <= 0) return 'out'
  if (stock <= 5) return 'low'
  return 'in'
}

export function getFallbackStock(product) {
  const existingStock = getStock(product)
  if (existingStock !== null) return existingStock

  let hash = 0
  const id = String(product.id || product.name || '')
  for (let index = 0; index < id.length; index += 1) {
    hash = (hash * 31 + id.charCodeAt(index)) % 97
  }
  return hash % 25
}
