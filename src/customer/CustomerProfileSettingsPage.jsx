import { useState } from 'react'
import { CheckCircle2, LockKeyhole, MapPin, Save, User } from 'lucide-react'
import { getCustomerProfile, getCustomerSession, saveCustomerProfile } from '../store/customerStore'

export default function CustomerProfileSettingsPage() {
  const customer = getCustomerSession()
  const [profile, setProfile] = useState(() => ({ phone: '', address: '', city: 'Nairobi', ...getCustomerProfile(customer?.id) }))
  const [saved, setSaved] = useState(false)

  const update = (field, value) => setProfile((current) => ({ ...current, [field]: value }))
  const submit = (event) => {
    event.preventDefault()
    saveCustomerProfile(profile, customer.id)
    setSaved(true)
    window.setTimeout(() => setSaved(false), 2500)
  }

  return (
    <div className="mx-auto w-full max-w-4xl">
      <div><p className="text-sm font-semibold uppercase tracking-wide accent-text">Account settings</p><h1 className="mt-1 text-2xl font-semibold sm:text-3xl">Profile settings</h1><p className="mt-1 text-sm text-gray-500">Manage your personal information and delivery preferences.</p></div>
      <form onSubmit={submit} className="mt-6 space-y-5">
        <section className="rounded-xl border border-gray-200 bg-white p-5 sm:p-6">
          <div className="flex items-center gap-3 border-b border-gray-100 pb-4"><User className="h-5 w-5 accent-text" /><div><h2 className="text-sm font-semibold">Personal information</h2><p className="mt-1 text-xs text-gray-500">Your account identity and contact details.</p></div></div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <label className="text-xs font-semibold text-gray-600">Full name<input value={customer?.name || ''} readOnly className="mt-1.5 w-full rounded-md border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm text-gray-600" /></label>
            <label className="text-xs font-semibold text-gray-600">Email address<input value={customer?.email || ''} readOnly className="mt-1.5 w-full rounded-md border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm text-gray-600" /></label>
            <label className="text-xs font-semibold text-gray-600 sm:col-span-2">Phone number<input required value={profile.phone} onChange={(event) => update('phone', event.target.value)} placeholder="e.g. 0712 345 678" className="mt-1.5 w-full rounded-md border border-gray-300 px-3 py-2.5 text-sm outline-none accent-focus" /></label>
          </div>
        </section>
        <section className="rounded-xl border border-gray-200 bg-white p-5 sm:p-6">
          <div className="flex items-center gap-3 border-b border-gray-100 pb-4"><MapPin className="h-5 w-5 accent-text" /><div><h2 className="text-sm font-semibold">Default delivery address</h2><p className="mt-1 text-xs text-gray-500">This address will be available during checkout.</p></div></div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2"><label className="text-xs font-semibold text-gray-600">City<input required value={profile.city} onChange={(event) => update('city', event.target.value)} className="mt-1.5 w-full rounded-md border border-gray-300 px-3 py-2.5 text-sm outline-none accent-focus" /></label><label className="text-xs font-semibold text-gray-600 sm:col-span-2">Street address<textarea required rows="3" value={profile.address} onChange={(event) => update('address', event.target.value)} placeholder="Enter your delivery address" className="mt-1.5 w-full resize-none rounded-md border border-gray-300 px-3 py-2.5 text-sm outline-none accent-focus" /></label></div>
        </section>
        <section className="flex items-center gap-3 rounded-xl border border-gray-200 bg-white p-5 text-xs text-gray-500 sm:p-6"><LockKeyhole className="h-5 w-5 shrink-0 text-gray-400" /><span>Password and sign-in security can be managed through account recovery.</span></section>
        <div className="flex flex-wrap items-center justify-end gap-3"><button type="submit" className="inline-flex min-h-11 items-center gap-2 rounded-md px-5 py-3 text-xs font-medium text-white accent-bg"><Save className="h-4 w-4" /> Save changes</button>{saved && <span className="inline-flex items-center gap-1 text-xs font-medium text-green-700"><CheckCircle2 className="h-4 w-4" /> Changes saved</span>}</div>
      </form>
    </div>
  )
}
