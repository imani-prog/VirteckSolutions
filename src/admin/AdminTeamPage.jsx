import { useState } from 'react'
import { Shield, Trash2, UserPlus } from 'lucide-react'
import { ROLE_DESCRIPTIONS, ROLE_PERMISSIONS, getTeamMembers, recordAudit, saveTeamMembers } from './adminAccess'

export default function AdminTeamPage() {
  const [members, setMembers] = useState(() => getTeamMembers())
  const [form, setForm] = useState({ name: '', email: '', role: 'Viewer' })

  const addMember = (event) => {
    event.preventDefault()
    if (!form.name.trim() || !form.email.trim()) return
    const member = {
      id: `team-${Date.now()}`,
      name: form.name.trim(),
      email: form.email.trim(),
      role: form.role,
      status: 'Active',
    }
    const updated = [...members, member]
    setMembers(updated)
    saveTeamMembers(updated)
    recordAudit('Added team member', 'Team member', `${member.role} role`, { eventType: 'CREATE', entityType: 'Team member', entityId: member.id })
    setForm({ name: '', email: '', role: 'Viewer' })
  }

  const changeRole = (member, role) => {
    const updated = members.map((item) => item.id === member.id ? { ...item, role } : item)
    setMembers(updated)
    saveTeamMembers(updated)
    recordAudit('Changed team role', 'Team member', `${member.role} to ${role}`, { eventType: 'UPDATE', entityType: 'Team member', entityId: member.id })
  }

  const removeMember = (member) => {
    if (member.role === 'Owner') return
    const updated = members.filter((item) => item.id !== member.id)
    setMembers(updated)
    saveTeamMembers(updated)
    recordAudit('Removed team member', 'Team member', `Removed ${member.email}`, { eventType: 'DELETE', entityType: 'Team member', entityId: member.id })
  }

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold sm:text-2xl">Team & permissions</h1>
        <p className="mt-1 text-xs text-gray-500">Manage who can access the admin panel and what they can do.</p>
      </div>

      <section className="rounded-lg border border-gray-200 bg-white p-4 sm:p-5">
        <form onSubmit={addMember} className="grid gap-2 border-b border-gray-100 pb-4 sm:grid-cols-[1fr_1fr_0.8fr_auto]">
          <input required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="Full name" aria-label="Team member name" className="rounded-md border border-gray-300 px-2.5 py-2 text-xs outline-none accent-focus" />
          <input required type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} placeholder="Email address" aria-label="Team member email" className="rounded-md border border-gray-300 px-2.5 py-2 text-xs outline-none accent-focus" />
          <select value={form.role} onChange={(event) => setForm({ ...form, role: event.target.value })} aria-label="Team member role" className="rounded-md border border-gray-300 px-2.5 py-2 text-xs outline-none accent-focus">
            {Object.keys(ROLE_PERMISSIONS).filter((role) => role !== 'Owner').map((role) => <option key={role} value={role}>{role}</option>)}
          </select>
          <button type="submit" className="inline-flex items-center justify-center gap-1 rounded-md px-3 py-2 text-xs font-medium text-white accent-bg accent-hover-bg"><UserPlus className="h-3.5 w-3.5" /> Add member</button>
        </form>

        <div className="mt-4 space-y-2">
          {members.map((member) => (
            <div key={member.id} className="flex flex-wrap items-center gap-3 rounded-lg border border-gray-100 px-3 py-3">
              <span className="flex h-8 w-8 items-center justify-center rounded-full accent-soft-bg text-xs font-semibold accent-text">{member.name.split(/\s+/).map((part) => part[0]).join('').slice(0, 2).toUpperCase()}</span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-semibold">{member.name}</p>
                <p className="truncate text-[11px] text-gray-400">{member.email}</p>
              </div>
              <span className="hidden max-w-xs text-[10px] text-gray-400 lg:block">{ROLE_DESCRIPTIONS[member.role]}</span>
              <select value={member.role} disabled={member.role === 'Owner'} onChange={(event) => changeRole(member, event.target.value)} aria-label={`Role for ${member.name}`} className="rounded-md border border-gray-200 px-2 py-1.5 text-xs outline-none accent-focus disabled:bg-gray-50">
                {Object.keys(ROLE_PERMISSIONS).map((role) => <option key={role} value={role}>{role}</option>)}
              </select>
              {member.role !== 'Owner' && <button type="button" onClick={() => removeMember(member)} aria-label={`Remove ${member.name}`} className="rounded-md p-1.5 text-red-500 hover:bg-red-50"><Trash2 className="h-3.5 w-3.5" /></button>}
            </div>
          ))}
        </div>
      </section>

      <section className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {Object.entries(ROLE_DESCRIPTIONS).map(([role, description]) => (
          <div key={role} className="rounded-lg border border-gray-200 bg-white p-3">
            <div className="flex items-center gap-2"><Shield className="h-4 w-4 accent-text" /><h2 className="text-xs font-semibold">{role}</h2></div>
            <p className="mt-2 text-[11px] leading-5 text-gray-500">{description}</p>
          </div>
        ))}
      </section>
    </div>
  )
}
