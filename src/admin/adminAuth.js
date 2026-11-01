import { getTeamMembers, recordAudit, saveTeamMembers, setCurrentAdmin } from './adminAccess'

const SESSION_KEY = 'Virteck-admin-session'
const AUTH_USERS_KEY = 'Virteck-admin-auth-users'
const SESSION_DURATION = 8 * 60 * 60 * 1000

const DEFAULT_PASSWORD = 'Virteck2027'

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
    // The login form reports storage errors through its normal validation state.
  }
}

async function hashPassword(password) {
  if (globalThis.crypto?.subtle) {
    const bytes = new TextEncoder().encode(password)
    const digest = await crypto.subtle.digest('SHA-256', bytes)
    return Array.from(new Uint8Array(digest)).map((byte) => byte.toString(16).padStart(2, '0')).join('')
  }
  return btoa(unescape(encodeURIComponent(password)))
}

function accountForMember(member, passwordHash) {
  return {
    id: member.id,
    name: member.name,
    email: member.email.toLowerCase(),
    role: member.role,
    status: member.status || 'Active',
    passwordHash,
  }
}

export async function getAuthUsers() {
  const stored = read(AUTH_USERS_KEY, null)
  if (stored) return stored
  const passwordHash = await hashPassword(DEFAULT_PASSWORD)
  const users = getTeamMembers().map((member) => accountForMember(member, passwordHash))
  write(AUTH_USERS_KEY, users)
  return users
}

async function syncAuthUsers(users) {
  const membersById = new Map(getTeamMembers().map((member) => [member.id, member]))
  const synced = users.map((user) => {
    const member = membersById.get(user.id)
    return member ? { ...user, name: member.name, email: member.email.toLowerCase(), role: member.role, status: member.status } : user
  })
  write(AUTH_USERS_KEY, synced)
  return synced
}

export function isAdminAuthed() {
  try {
    const session = JSON.parse(sessionStorage.getItem(SESSION_KEY) || 'null')
    if (!session?.user || session.expiresAt <= Date.now()) {
      sessionStorage.removeItem(SESSION_KEY)
      return false
    }
    return true
  } catch {
    return false
  }
}

export async function loginAdmin(email, password) {
  const normalizedEmail = email.trim().toLowerCase()
  const passwordHash = await hashPassword(password)
  let users = await syncAuthUsers(await getAuthUsers())
  let user = users.find((item) => item.email === normalizedEmail)

  if (!user || user.status !== 'Active' || user.passwordHash !== passwordHash) {
    if (user) recordAudit('Failed admin sign in', 'Admin session', 'Invalid password', { eventType: 'LOGIN', status: 'Failed', entityType: 'Admin session', entityId: user.id })
    return { success: false, error: 'Invalid email or password.' }
  }

  // Accounts created by the prototype registration form are admin operators,
  // not read-only viewers. Migrate older self-registered viewer accounts too.
  const defaultPasswordHash = await hashPassword(DEFAULT_PASSWORD)
  if (user.authType === 'self-registered' || (user.id.startsWith('team-') && user.role === 'Viewer' && user.passwordHash !== defaultPasswordHash)) {
    user = { ...user, role: 'Manager', authType: 'self-registered' }
    users = users.map((item) => item.id === user.id ? user : item)
    write(AUTH_USERS_KEY, users)
    const members = getTeamMembers().map((member) => member.id === user.id ? { ...member, role: 'Manager' } : member)
    saveTeamMembers(members)
  }

  const currentAdmin = { id: user.id, name: user.name, email: user.email, role: user.role, status: user.status }
  setCurrentAdmin(currentAdmin)
  try {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify({ user: currentAdmin, createdAt: Date.now(), expiresAt: Date.now() + SESSION_DURATION }))
  } catch {
    return { success: false, error: 'Unable to create a browser session. Please enable storage and try again.' }
  }
  recordAudit('Signed in', 'Admin session', 'Password authentication', { eventType: 'LOGIN', entityType: 'Admin session', entityId: user.id })
  return { success: true, user: currentAdmin }
}

export async function registerAdmin({ name, email, password }) {
  const normalizedEmail = email.trim().toLowerCase()
  const users = await getAuthUsers()
  if (users.some((user) => user.email === normalizedEmail)) return { success: false, error: 'An account with this email already exists.' }
  if (password.length < 8) return { success: false, error: 'Password must be at least 8 characters.' }

  const member = { id: `team-${Date.now()}`, name: name.trim(), email: normalizedEmail, role: 'Manager', status: 'Active' }
  const account = { ...accountForMember(member, await hashPassword(password)), authType: 'self-registered' }
  write(AUTH_USERS_KEY, [...users, account])
  saveTeamMembers([...getTeamMembers(), member])
  recordAudit('Registered admin account', 'Team member', 'Viewer account created', { eventType: 'CREATE', entityType: 'Team member', entityId: member.id })
  return { success: true }
}

export async function resetAdminPassword(email, password) {
  const normalizedEmail = email.trim().toLowerCase()
  const users = await getAuthUsers()
  const index = users.findIndex((user) => user.email === normalizedEmail)
  if (index < 0) return { success: false, error: 'No account was found with that email.' }
  if (password.length < 8) return { success: false, error: 'Password must be at least 8 characters.' }
  const passwordHash = await hashPassword(password)
  const updated = users.map((user, userIndex) => userIndex === index ? { ...user, passwordHash } : user)
  write(AUTH_USERS_KEY, updated)
  recordAudit('Reset admin password', 'Admin account', 'Password reset from the recovery form', { eventType: 'UPDATE', entityType: 'Admin account', entityId: users[index].id })
  return { success: true }
}

export function logoutAdmin() {
  try { sessionStorage.removeItem(SESSION_KEY) } catch {}
}
