import { useState } from 'react'
import { Save } from 'lucide-react'
import { SITE, WHATSAPP_NUMBER } from '../config'

export default function SettingsPage() {
  const [form, setForm] = useState({
    name: SITE.name,
    tagline: SITE.tagline,
    city: SITE.city,
    email: SITE.email,
    phoneDisplay: SITE.phoneDisplay,
    whatsappNumber: WHATSAPP_NUMBER,
  })
  const [saved, setSaved] = useState(false)

  const update = (key) => (e) => {
    setForm((f) => ({ ...f, [key]: e.target.value }))
    setSaved(false)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    setSaved(true)
  }

  return (
    <div>
      <h1 className="font-display text-xl font-semibold sm:text-2xl" style={{ color: 'var(--color-text)' }}>Settings</h1>
      <p className="mt-1 text-sm" style={{ color: 'var(--color-text-soft)' }}>Business details shown across the storefront.</p>

      <form onSubmit={handleSubmit} className="mt-5 max-w-lg space-y-3 rounded-xl border border-gray-300 p-5" style={{ backgroundColor: 'var(--color-paper-raised)' }}>
        <Field label="Business name">
          <input value={form.name} onChange={update('name')} className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm" />
        </Field>
        <Field label="Tagline">
          <input value={form.tagline} onChange={update('tagline')} className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm" />
        </Field>
        <Field label="City">
          <input value={form.city} onChange={update('city')} className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm" />
        </Field>
        <Field label="Email">
          <input type="email" value={form.email} onChange={update('email')} className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm" />
        </Field>
        <Field label="Displayed phone number">
          <input value={form.phoneDisplay} onChange={update('phoneDisplay')} className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm" />
        </Field>
        <Field label="WhatsApp number (international, no +)">
          <input value={form.whatsappNumber} onChange={update('whatsappNumber')} className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm" />
        </Field>

        <button type="submit" className="flex items-center gap-1.5 rounded-md px-4 py-2 text-sm font-medium text-white" style={{ backgroundColor: 'var(--color-signal)' }}>
          <Save className="h-4 w-4" />
          Save changes
        </button>
        {saved && (
          <p className="text-xs" style={{ color: 'var(--color-text-soft)' }}>
            Saved here for preview only — update <code>src/config.js</code> directly for this to take effect site-wide until settings are backend-driven.
          </p>
        )}
      </form>
    </div>
  )
}

function Field({ label, children }) {
  return (
    <label className="block">
      <span className="text-xs font-semibold" style={{ color: 'var(--color-text-soft)' }}>{label}</span>
      {children}
    </label>
  )
}