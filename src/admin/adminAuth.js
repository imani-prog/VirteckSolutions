const SESSION_KEY = 'verteck-admin-session'
const ADMIN_PASSCODE = 'verteck2026' // change this

export function isAdminAuthed() {
  try {
    return sessionStorage.getItem(SESSION_KEY) === 'true'
  } catch {
    return false
  }
}

export function loginAdmin(passcode) {
  if (passcode === ADMIN_PASSCODE) {
    try { sessionStorage.setItem(SESSION_KEY, 'true') } catch {}
    return true
  }
  return false
}

export function logoutAdmin() {
  try { sessionStorage.removeItem(SESSION_KEY) } catch {}
}