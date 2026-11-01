import { useState } from 'react'
import { Check, Clock3, KeyRound, Mail, Monitor, Shield, User, Bell, Globe, LogOut } from 'lucide-react'
import { Link } from 'react-router-dom'
import { getAuditLog, getCurrentAdmin, recordAudit, setCurrentAdmin } from './adminAccess'
import { logoutAdmin } from './adminAuth'

const PROFILE_PREFERENCES_KEY = 'Virteck-admin-profile-preferences'

const DEFAULT_PREFERENCES = {
  emailAlerts: true,
  securityAlerts: true,
  weeklySummary: false,
  timezone: 'Africa/Nairobi',
  language: 'English',
}

function readPreferences() {
  try {
    const stored = localStorage.getItem(PROFILE_PREFERENCES_KEY)
    return stored ? { ...DEFAULT_PREFERENCES, ...JSON.parse(stored) } : DEFAULT_PREFERENCES
  } catch {
    return DEFAULT_PREFERENCES
  }
}

function savePreferences(preferences) {
  try {
    localStorage.setItem(PROFILE_PREFERENCES_KEY, JSON.stringify(preferences))
  } catch {
    // Preferences remain available for the current session when storage is unavailable.
  }
}

function Toggle({ label, description, enabled, onToggle }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-gray-100 py-3 last:border-0">
      <div>
        <p className="text-xs font-medium text-gray-800">{label}</p>
        <p className="mt-1 text-[11px] leading-5 text-gray-500">{description}</p>
      </div>
      <button type="button" role="switch" aria-checked={enabled} aria-label={label} onClick={onToggle} className="relative mt-0.5 h-5 w-9 shrink-0 rounded-full transition-colors" style={{ backgroundColor: enabled ? 'var(--color-signal)' : '#D1D5DB' }}>
        <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow-sm transition-all ${enabled ? 'left-4' : 'left-0.5'}`} />
      </button>
    </div>
  )
}

export default function AdminProfilePage() {
  const [admin, setAdmin] = useState(() => getCurrentAdmin())
  const [preferences, setPreferences] = useState(readPreferences)
  const [saved, setSaved] = useState(false)
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(() => {
    try { return localStorage.getItem('Virteck-admin-2fa') === 'true' } catch { return false }
  })
  const recentActivity = getAuditLog().filter((log) => log.actorId === admin.id).slice(0, 5)

  const updatePreference = (key, value) => {
    const updated = { ...preferences, [key]: value }
    setPreferences(updated)
    savePreferences(updated)
  }

  const saveProfile = (event) => {
    event.preventDefault()
    const updated = { ...admin, name: admin.name.trim(), email: admin.email.trim() }
    if (!updated.name || !updated.email) return
    setAdmin(updated)
    setCurrentAdmin(updated)
    recordAudit('Updated admin profile', 'Admin profile', 'Changed profile information', { eventType: 'UPDATE', entityType: 'Admin profile', entityId: updated.id })
    setSaved(true)
    window.setTimeout(() => setSaved(false), 2500)
  }

  const toggleTwoFactor = () => {
    const enabled = !twoFactorEnabled
    setTwoFactorEnabled(enabled)
    try { localStorage.setItem('Virteck-admin-2fa', String(enabled)) } catch {}
    recordAudit(enabled ? 'Enabled two-factor authentication' : 'Disabled two-factor authentication', 'Admin security', enabled ? 'Authenticator protection enabled' : 'Authenticator protection disabled', { eventType: 'UPDATE', entityType: 'Admin security', entityId: admin.id })
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-semibold sm:text-2xl">Admin profile</h1>
        <p className="mt-1 text-xs text-gray-500">Manage your identity, security, preferences, and administrator activity.</p>
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.35fr)_minmax(300px,0.65fr)]">
        <div className="space-y-5">
          <section className="rounded-lg border border-gray-200 bg-white">
            <div className="flex items-center gap-3 border-b border-gray-100 p-5">
              <span className="flex h-12 w-12 items-center justify-center rounded-full accent-soft-bg text-lg font-semibold accent-text">{admin.name.split(/\s+/).map((part) => part[0]).join('').slice(0, 2).toUpperCase()}</span>
              <div className="min-w-0">
                <h2 className="truncate text-sm font-semibold">{admin.name}</h2>
                <p className="text-xs text-gray-500">{admin.role} administrator <span className="mx-1 text-gray-300">·</span> ID {admin.id}</p>
              </div>
              <span className="ml-auto inline-flex items-center gap-1.5 rounded-full bg-green-50 px-2.5 py-1 text-[10px] font-semibold text-green-700"><span className="h-1.5 w-1.5 rounded-full bg-green-500" /> Active</span>
            </div>
            <form onSubmit={saveProfile} className="space-y-4 p-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block"><span className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-gray-600"><User className="h-3.5 w-3.5" /> Full name</span><input required value={admin.name} onChange={(event) => setAdmin({ ...admin, name: event.target.value })} className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none accent-focus" /></label>
                <label className="block"><span className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-gray-600"><Mail className="h-3.5 w-3.5" /> Email address</span><input required type="email" value={admin.email} onChange={(event) => setAdmin({ ...admin, email: event.target.value })} className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none accent-focus" /></label>
              </div>
              <div className="flex items-center gap-2 rounded-md bg-gray-50 px-3 py-2.5 text-xs text-gray-500"><Shield className="h-4 w-4 accent-text" /><span>Role: <strong className="text-gray-700">{admin.role}</strong>. Permissions are managed from <Link to="/admin/team" className="font-medium accent-text hover:underline">Team & permissions</Link>.</span></div>
              <div className="flex items-center justify-end gap-3">{saved && <span className="inline-flex items-center gap-1 text-xs text-green-600"><Check className="h-3.5 w-3.5" /> Saved</span>}<button type="submit" className="rounded-md px-4 py-2 text-xs font-medium text-white accent-bg accent-hover-bg">Save changes</button></div>
            </form>
          </section>

          <section className="rounded-lg border border-gray-200 bg-white p-5">
            <div className="flex items-start justify-between gap-3 border-b border-gray-100 pb-3"><div><h2 className="text-sm font-semibold">Notification preferences</h2><p className="mt-1 text-xs text-gray-500">Choose which administrator updates are sent to your email.</p></div><Bell className="h-4 w-4 accent-text" /></div>
            <div className="pt-1">
              <Toggle label="Order and inventory alerts" description="Receive operational alerts assigned to your role." enabled={preferences.emailAlerts} onToggle={() => updatePreference('emailAlerts', !preferences.emailAlerts)} />
              <Toggle label="Security alerts" description="Be notified about sign-ins, role changes, and security events." enabled={preferences.securityAlerts} onToggle={() => updatePreference('securityAlerts', !preferences.securityAlerts)} />
              <Toggle label="Weekly store summary" description="Receive a weekly performance summary by email." enabled={preferences.weeklySummary} onToggle={() => updatePreference('weeklySummary', !preferences.weeklySummary)} />
            </div>
          </section>
        </div>

        <div className="space-y-5">
          <section className="rounded-lg border border-gray-200 bg-white p-5">
            <div className="flex items-start justify-between gap-3"><div><h2 className="text-sm font-semibold">Security & access</h2><p className="mt-1 text-xs text-gray-500">Protect this administrator account.</p></div><KeyRound className="h-4 w-4 accent-text" /></div>
            <div className="mt-4 divide-y divide-gray-100">
              <div className="flex items-center justify-between gap-3 py-3"><div><p className="text-xs font-medium">Password</p><p className="mt-1 text-[11px] text-gray-500">Update your admin sign-in password.</p></div><Link to="/admin/settings" className="rounded-md border border-gray-200 px-2.5 py-1.5 text-[11px] font-medium hover:bg-gray-50">Change</Link></div>
              <div className="flex items-center justify-between gap-3 py-3"><div><p className="text-xs font-medium">Two-factor authentication</p><p className="mt-1 text-[11px] text-gray-500">{twoFactorEnabled ? 'Authenticator protection is enabled.' : 'Add an extra verification step.'}</p></div><button type="button" onClick={toggleTwoFactor} className="rounded-md border border-gray-200 px-2.5 py-1.5 text-[11px] font-medium hover:bg-gray-50">{twoFactorEnabled ? 'Disable' : 'Enable'}</button></div>
              <div className="flex items-center justify-between gap-3 py-3"><div><p className="text-xs font-medium">Current session</p><p className="mt-1 text-[11px] text-gray-500">This browser · Active now</p></div><span className="text-[11px] font-medium text-green-600">Active</span></div>
            </div>
          </section>

          <section className="rounded-lg border border-gray-200 bg-white p-5">
            <div className="flex items-start justify-between gap-3"><div><h2 className="text-sm font-semibold">Regional preferences</h2><p className="mt-1 text-xs text-gray-500">These preferences affect your admin experience only.</p></div><Globe className="h-4 w-4 accent-text" /></div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-1">
              <label className="text-xs font-medium text-gray-600">Timezone<select value={preferences.timezone} onChange={(event) => updatePreference('timezone', event.target.value)} className="mt-1.5 w-full rounded-md border border-gray-200 px-2.5 py-2 text-xs outline-none accent-focus"><option>Africa/Nairobi</option><option>UTC</option><option>Europe/London</option></select></label>
              <label className="text-xs font-medium text-gray-600">Language<select value={preferences.language} onChange={(event) => updatePreference('language', event.target.value)} className="mt-1.5 w-full rounded-md border border-gray-200 px-2.5 py-2 text-xs outline-none accent-focus"><option>English</option><option>Swahili</option></select></label>
            </div>
          </section>

          <section className="rounded-lg border border-gray-200 bg-white p-5">
            <div className="flex items-start justify-between gap-3"><div><h2 className="text-sm font-semibold">Recent activity</h2><p className="mt-1 text-xs text-gray-500">Your latest administrator actions.</p></div><Clock3 className="h-4 w-4 accent-text" /></div>
            <div className="mt-3 space-y-3">{recentActivity.length ? recentActivity.map((log) => <div key={log.id} className="border-b border-gray-100 pb-2 last:border-0 last:pb-0"><p className="text-xs font-medium">{log.action}</p><p className="mt-1 text-[10px] text-gray-400">{log.entity} · {new Date(log.createdAt).toLocaleString('en-KE', { dateStyle: 'medium', timeStyle: 'short' })}</p></div>) : <p className="text-xs text-gray-500">No recent activity for this administrator.</p>}</div>
            <Link to="/admin/audit-logs" className="mt-3 inline-block text-[11px] font-medium accent-text hover:underline">View all audit logs</Link>
          </section>

          <button type="button" onClick={() => { logoutAdmin(); window.location.assign('/admin/login') }} className="inline-flex items-center gap-2 text-xs font-medium text-red-600 hover:underline"><LogOut className="h-3.5 w-3.5" /> Sign out of this account</button>
        </div>
      </div>
    </div>
  )
}
