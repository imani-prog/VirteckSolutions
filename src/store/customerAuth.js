import {
  clearCustomerSession,
  getCustomerAccounts,
  saveCustomerAccounts,
  saveCustomerSession,
} from './customerStore'

const SESSION_DURATION = 30 * 24 * 60 * 60 * 1000

async function hashPassword(password) {
  if (globalThis.crypto?.subtle) {
    const bytes = new TextEncoder().encode(password)
    const digest = await crypto.subtle.digest('SHA-256', bytes)
    return Array.from(new Uint8Array(digest)).map((byte) => byte.toString(16).padStart(2, '0')).join('')
  }
  return btoa(unescape(encodeURIComponent(password)))
}

function publicCustomer(account) {
  return { id: account.id, name: account.name, email: account.email, createdAt: account.createdAt }
}

export async function registerCustomer({ name, email, password }) {
  const normalizedEmail = email.trim().toLowerCase()
  const accounts = getCustomerAccounts()
  if (accounts.some((account) => account.email === normalizedEmail)) return { success: false, error: 'An account with this email already exists.' }
  if (password.length < 8) return { success: false, error: 'Password must be at least 8 characters.' }
  const account = {
    id: `customer-${Date.now()}`,
    name: name.trim(),
    email: normalizedEmail,
    passwordHash: await hashPassword(password),
    createdAt: new Date().toISOString(),
  }
  saveCustomerAccounts([...accounts, account])
  return { success: true, customer: publicCustomer(account) }
}

export async function loginCustomer(email, password) {
  const normalizedEmail = email.trim().toLowerCase()
  const account = getCustomerAccounts().find((candidate) => candidate.email === normalizedEmail)
  if (!account || account.passwordHash !== await hashPassword(password)) return { success: false, error: 'Invalid email or password.' }
  const customer = publicCustomer(account)
  saveCustomerSession({ ...customer, expiresAt: Date.now() + SESSION_DURATION })
  return { success: true, customer }
}

export async function resetCustomerPassword(email, password) {
  const normalizedEmail = email.trim().toLowerCase()
  const accounts = getCustomerAccounts()
  const index = accounts.findIndex((account) => account.email === normalizedEmail)
  if (index < 0) return { success: false, error: 'No customer account was found with that email.' }
  if (password.length < 8) return { success: false, error: 'Password must be at least 8 characters.' }
  const updated = [...accounts]
  updated[index] = { ...updated[index], passwordHash: await hashPassword(password) }
  saveCustomerAccounts(updated)
  return { success: true }
}

export function logoutCustomer() {
  clearCustomerSession()
}
