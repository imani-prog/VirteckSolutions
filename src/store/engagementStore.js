import { getOrders } from '../admin/adminStore'
import { getCustomerSession } from './customerStore'

const REVIEWS_KEY = 'virteck-customer-reviews'

function readReviews() {
  try {
    const value = JSON.parse(localStorage.getItem(REVIEWS_KEY) || '[]')
    return Array.isArray(value) ? value : []
  } catch {
    return []
  }
}

function writeReviews(reviews) {
  try {
    localStorage.setItem(REVIEWS_KEY, JSON.stringify(reviews))
  } catch {}
}

export function getProductReviews(productId) {
  return readReviews().filter((review) => review.productId === productId)
}

export function getCustomerReviews(customerId = getCustomerSession()?.id) {
  return customerId ? readReviews().filter((review) => review.customerId === customerId) : []
}

export function saveProductReview({ productId, rating, comment, customer }) {
  const reviews = readReviews()
  const existing = reviews.find((review) => review.productId === productId && review.customerId === customer.id)
  const review = {
    id: existing?.id || `review-${Date.now()}`,
    productId,
    customerId: customer.id,
    customerName: customer.name,
    rating: Math.max(1, Math.min(5, Number(rating))),
    comment: comment.trim(),
    createdAt: existing?.createdAt || new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
  writeReviews(existing ? reviews.map((item) => item.id === existing.id ? review : item) : [review, ...reviews])
  return review
}

export function getCustomerLoyalty(customerId = getCustomerSession()?.id) {
  if (!customerId) return { points: 0, tier: 'Member', nextTier: 'Silver', progress: 0, deliveredOrders: 0 }
  const deliveredOrders = getOrders().filter((order) => order.customerId === customerId && ['delivered', 'completed'].includes(order.status?.toLowerCase()))
  const points = deliveredOrders.reduce((total, order) => total + Math.floor((Number(order.amount) || 0) / 100), 0)
  const tier = points >= 5000 ? 'Gold' : points >= 1500 ? 'Silver' : 'Member'
  const nextTier = tier === 'Member' ? 'Silver' : tier === 'Silver' ? 'Gold' : 'Gold'
  const threshold = tier === 'Member' ? 1500 : tier === 'Silver' ? 5000 : points
  return { points, tier, nextTier, progress: threshold ? Math.min(100, Math.round((points / threshold) * 100)) : 100, deliveredOrders }
}
