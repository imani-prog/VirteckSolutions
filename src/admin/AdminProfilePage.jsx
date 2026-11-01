import { useState } from 'react'
import { Check, Mail, Shield, User } from 'lucide-react'
import { getCurrentAdmin, recordAudit, setCurrentAdmin } from './adminAccess'

export default function AdminProfilePage() {
  const [admin, setAdmin] = useState(() => getCurrentAdmin())
  const [saved, setSaved] = useState(false)

  const saveProfile = (event) => {
    event.preventDefault()
    const updated = { ...admin, name: admin.name.trim(), email: admin.email.trim() }
    if (!updated.name || !updated.email) return
    setAdmin(updated)
    setCurrentAdmin(updated)
    recordAudit('Updated admin profile', 'Administrator', 'Changed profile information', {
      eventType: 'UPDATE',
      entityType: 'Admin profile',
      entityId: updated.id,
    })
    setSaved(true)
    window.setTimeout(() => setSaved(false), 2500)
  }

  return (
    <div className="max-w-3xl space-y-4">
      <div>
        <h1 className="text-xl font-semibold sm:text-2xl">Admin profile</h1>
        <p className="mt-1 text-xs text-gray-500">Manage your administrator identity and account details.</p>
      </div>

      <section className="rounded-lg border border-gray-200 bg-white">
        <div className="flex items-center gap-3 border-b border-gray-100 p-5">
          <span className="flex h-12 w-12 items-center justify-center rounded-full accent-soft-bg text-lg font-semibold accent-text">
            {admin.name.split(/\s+/).map((part) => part[0]).join('').slice(0, 2).toUpperCase()}
          </span>
          <div>
            <h2 className="text-sm font-semibold">{admin.name}</h2>
            <p className="text-xs text-gray-500">{admin.role} administrator</p>
          </div>
        </div>

        <form onSubmit={saveProfile} className="space-y-4 p-5">
          <label className="block">
            <span className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-gray-600"><User className="h-3.5 w-3.5" /> Full name</span>
            <input required value={admin.name} onChange={(event) => setAdmin({ ...admin, name: event.target.value })} className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none accent-focus" />
          </label>
          <label className="block">
            <span className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-gray-600"><Mail className="h-3.5 w-3.5" /> Email address</span>
            <input required type="email" value={admin.email} onChange={(event) => setAdmin({ ...admin, email: event.target.value })} className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none accent-focus" />
          </label>
          <div className="flex items-center gap-2 rounded-md bg-gray-50 px-3 py-2.5 text-xs text-gray-500">
            <Shield className="h-4 w-4 accent-text" />
            <span>Role: <strong className="text-gray-700">{admin.role}</strong>. Permissions are managed from Team & permissions.</span>
          </div>
          <div className="flex items-center justify-end gap-3">
            {saved && <span className="inline-flex items-center gap-1 text-xs text-green-600"><Check className="h-3.5 w-3.5" /> Saved</span>}
            <button type="submit" className="rounded-md px-4 py-2 text-xs font-medium text-white accent-bg accent-hover-bg">Save changes</button>
          </div>
        </form>
      </section>
    </div>
  )
}
