export const PERSONALIZATION_KEYS = {
  viewedProducts: 'virteck-viewed-products',
  favoriteProducts: 'virteck-favorite-products',
  comparedProducts: 'virteck-compared-products',
  shopPreferences: 'virteck-shop-preferences',
}

export function readLocalStorage(key, fallback) {
  try {
    const value = JSON.parse(localStorage.getItem(key) || 'null')
    return value ?? fallback
  } catch {
    return fallback
  }
}

export function writeLocalStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Continue with an in-memory experience when storage is unavailable.
  }
}
