import { useState } from 'react'
import {
  Save,
  User,
  Store,
  ShoppingCart,
  Bell,
  Shield,
  MessageCircle,
  Settings,
  CheckCircle2,
  X,
  Eye,
  EyeOff,
  AlertTriangle,
  Trash2,
} from 'lucide-react'
import { SITE, WHATSAPP_NUMBER } from '../config'
import { saveOrders } from './adminStore'

function CardHeader({ icon: Icon, title, description }) {
  return (
    <div className="border-b border-gray-200 p-5">
      <div className="flex items-start gap-3">
        <div
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
          style={{ backgroundColor: 'var(--color-paper)', color: 'var(--color-signal)' }}
        >
          <Icon className="h-4 w-4" />
        </div>

        <div className="min-w-0">
          <h2 className="text-sm font-semibold" style={{ color: 'var(--color-text)' }}>
            {title}
          </h2>
          <p className="mt-0.5 text-xs leading-5" style={{ color: 'var(--color-text-soft)' }}>
            {description}
          </p>
        </div>
      </div>
    </div>
  )
}

function SettingsSection({ icon, title, description, children, tone = 'default' }) {
  const toneStyles =
    tone === 'danger'
      ? { borderColor: '#FCA5A5' }
      : {}

  return (
    <div
      className="overflow-hidden rounded-xl border border-gray-300"
      style={{ backgroundColor: 'var(--color-paper-raised)', ...toneStyles }}
    >
      <CardHeader icon={icon} title={title} description={description} />
      <div className="divide-y divide-gray-200">{children}</div>
    </div>
  )
}

function Field({ label, children }) {
  return (
    <label className="block min-w-0">
      <span className="text-xs font-semibold" style={{ color: 'var(--color-text-soft)' }}>
        {label}
      </span>
      {children}
    </label>
  )
}

function SettingToggle({ label, description, enabled, onToggle }) {
  return (
    <div className="flex items-start gap-4 p-5">
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium" style={{ color: 'var(--color-text)' }}>
          {label}
        </p>
        <p className="mt-1 max-w-xl text-xs leading-5" style={{ color: 'var(--color-text-soft)' }}>
          {description}
        </p>
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={enabled}
        aria-label={label}
        onClick={onToggle}
        className="relative mt-0.5 h-5 w-9 shrink-0 rounded-full transition-colors"
        style={{ backgroundColor: enabled ? 'var(--color-signal)' : '#D1D5DB' }}
      >
        <div
          className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow-sm transition-all ${
            enabled ? 'left-4' : 'left-0.5'
          }`}
        />
      </button>
    </div>
  )
}

function SettingRow({ label, value }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 px-5 py-3.5">
      <span className="text-xs" style={{ color: 'var(--color-text-soft)' }}>
        {label}
      </span>
      <span className="break-all text-xs font-semibold" style={{ color: 'var(--color-text)' }}>
        {value}
      </span>
    </div>
  )
}

function ChangePasswordModal({ onClose, onSaved }) {
  const [form, setForm] = useState({ current: '', next: '', confirm: '' })
  const [showCurrent, setShowCurrent] = useState(false)
  const [showNext, setShowNext] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()

    if (!form.current.trim()) {
      setError('Enter your current password.')
      return
    }
    if (form.next.length < 8) {
      setError('New password must be at least 8 characters.')
      return
    }
    if (form.next !== form.confirm) {
      setError('New password and confirmation do not match.')
      return
    }

    setError('')
    onSaved()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button type="button" aria-label="Close modal" onClick={onClose} className="absolute inset-0 bg-black/40" />

      <div
        className="relative z-10 w-full max-w-md overflow-hidden rounded-xl border border-gray-300 shadow-xl"
        style={{ backgroundColor: 'var(--color-paper-raised)' }}
      >
        <div className="flex items-start justify-between gap-4 border-b border-gray-200 p-5">
          <div>
            <h2 className="text-base font-semibold" style={{ color: 'var(--color-text)' }}>
              Change password
            </h2>
            <p className="mt-1 text-xs leading-5" style={{ color: 'var(--color-text-soft)' }}>
              Choose a strong password you don't use elsewhere.
            </p>
          </div>

          <button type="button" onClick={onClose} className="shrink-0 rounded-md p-1.5 hover:bg-gray-100">
            <X className="h-4 w-4" style={{ color: 'var(--color-text-soft)' }} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5">
          <div className="space-y-4">
            <Field label="Current password">
              <div className="relative mt-1">
                <input
                  autoFocus
                  type={showCurrent ? 'text' : 'password'}
                  value={form.current}
                  onChange={(e) => setForm((f) => ({ ...f, current: e.target.value }))}
                  className="w-full rounded-md border border-gray-300 px-3 py-2 pr-9 text-sm outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowCurrent((v) => !v)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showCurrent ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </Field>

            <Field label="New password">
              <div className="relative mt-1">
                <input
                  type={showNext ? 'text' : 'password'}
                  value={form.next}
                  onChange={(e) => setForm((f) => ({ ...f, next: e.target.value }))}
                  className="w-full rounded-md border border-gray-300 px-3 py-2 pr-9 text-sm outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowNext((v) => !v)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showNext ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </Field>

            <Field label="Confirm new password">
              <input
                type={showNext ? 'text' : 'password'}
                value={form.confirm}
                onChange={(e) => setForm((f) => ({ ...f, confirm: e.target.value }))}
                className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none"
              />
            </Field>

            {error && <p className="text-xs font-medium text-red-600">{error}</p>}
          </div>

          <div className="mt-5 flex flex-col-reverse gap-2 border-t border-gray-200 pt-4 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              className="w-full rounded-md border border-gray-300 px-4 py-2 text-sm font-medium sm:w-auto"
              style={{ color: 'var(--color-text)' }}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="w-full rounded-md px-4 py-2 text-sm font-medium text-white sm:w-auto"
              style={{ backgroundColor: 'var(--color-signal)' }}
            >
              Update password
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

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

  const [orderSettings, setOrderSettings] = useState({
    acceptOrders: true,
    requireConfirmation: true,
    whatsappNotifications: true,
  })

  const [notificationSettings, setNotificationSettings] = useState({
    newOrderAlerts: true,
    lowStockAlerts: true,
    customerMessages: true,
  })

  const [whatsappEnabled, setWhatsappEnabled] = useState(true)

  const [passwordModalOpen, setPasswordModalOpen] = useState(false)
  const [passwordUpdated, setPasswordUpdated] = useState(false)

  const [clearingOrders, setClearingOrders] = useState(false)

  const update = (key) => (e) => {
    setForm((f) => ({ ...f, [key]: e.target.value }))
    setSaved(false)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    setSaved(true)
  }

  const toggleOrderSetting = (key) => {
    setOrderSettings((s) => ({ ...s, [key]: !s[key] }))
  }

  const toggleNotificationSetting = (key) => {
    setNotificationSettings((s) => ({ ...s, [key]: !s[key] }))
  }

  const handlePasswordSaved = () => {
    setPasswordModalOpen(false)
    setPasswordUpdated(true)
    setTimeout(() => setPasswordUpdated(false), 4000)
  }

  const handleClearOrders = () => {
    if (!confirm('This will permanently delete all order history. Continue?')) return
    saveOrders([])
    setClearingOrders(true)
    setTimeout(() => setClearingOrders(false), 4000)
  }

  return (
    <div>
      <div>
        <h1 className="text-xl font-semibold sm:text-2xl" style={{ color: 'var(--color-text)' }}>
          Settings
        </h1>
        <p className="mt-1 max-w-2xl text-sm" style={{ color: 'var(--color-text-soft)' }}>
          Manage your administrator account, store configuration, order handling, notifications and security
          preferences.
        </p>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-5 xl:grid-cols-2">
        <div className="space-y-5">
          <SettingsSection icon={User} title="Admin Profile" description="Manage the administrator account information.">
            <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2">
              <Field label="Admin name">
                <input
                  value="Administrator"
                  readOnly
                  className="mt-1 w-full rounded-md border border-gray-300 bg-gray-50 px-3 py-2 text-sm outline-none"
                />
              </Field>

              <Field label="Admin email">
                <input
                  type="email"
                  value={form.email}
                  onChange={update('email')}
                  className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none"
                />
              </Field>
            </div>
          </SettingsSection>

          <form
            onSubmit={handleSubmit}
            className="rounded-xl border border-gray-300"
            style={{ backgroundColor: 'var(--color-paper-raised)' }}
          >
            <CardHeader
              icon={Store}
              title="Store Configuration"
              description="Manage the information displayed across the store."
            />

            <div className="p-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field label="Business name">
                  <input
                    value={form.name}
                    onChange={update('name')}
                    className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none"
                  />
                </Field>

                <Field label="City">
                  <input
                    value={form.city}
                    onChange={update('city')}
                    className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none"
                  />
                </Field>

                <div className="sm:col-span-2">
                  <Field label="Store tagline">
                    <input
                      value={form.tagline}
                      onChange={update('tagline')}
                      className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none"
                    />
                  </Field>
                </div>

                <Field label="Displayed phone number">
                  <input
                    value={form.phoneDisplay}
                    onChange={update('phoneDisplay')}
                    className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none"
                  />
                </Field>

                <Field label="Store email">
                  <input
                    type="email"
                    value={form.email}
                    onChange={update('email')}
                    className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none"
                  />
                </Field>

                <div className="sm:col-span-2">
                  <Field label="WhatsApp number (international, no +)">
                    <input
                      value={form.whatsappNumber}
                      onChange={update('whatsappNumber')}
                      className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none"
                    />
                  </Field>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-3 border-t border-gray-200 p-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-h-5">
                {saved && (
                  <p className="flex items-center gap-1.5 text-xs" style={{ color: 'var(--color-signal)' }}>
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Changes saved for preview.
                  </p>
                )}
              </div>

              <button
                type="submit"
                className="flex w-full items-center justify-center gap-1.5 rounded-md px-4 py-2 text-sm font-medium text-white transition-opacity hover:opacity-90 sm:w-auto"
                style={{ backgroundColor: 'var(--color-signal)' }}
              >
                <Save className="h-4 w-4" />
                Save changes
              </button>
            </div>
          </form>

          <SettingsSection
            icon={ShoppingCart}
            title="Order Settings"
            description="Control how orders are received and processed."
          >
            <SettingToggle
              label="Accept new orders"
              description="Allow customers to place new orders."
              enabled={orderSettings.acceptOrders}
              onToggle={() => toggleOrderSetting('acceptOrders')}
            />

            <SettingToggle
              label="Require order confirmation"
              description="Orders must be confirmed by an administrator before processing."
              enabled={orderSettings.requireConfirmation}
              onToggle={() => toggleOrderSetting('requireConfirmation')}
            />

            <SettingToggle
              label="WhatsApp order notifications"
              description="Receive new order notifications through WhatsApp."
              enabled={orderSettings.whatsappNotifications}
              onToggle={() => toggleOrderSetting('whatsappNotifications')}
            />
          </SettingsSection>

          {/* Danger zone */}
          <SettingsSection
            icon={AlertTriangle}
            title="Danger Zone"
            description="Irreversible actions — proceed with caution."
            tone="danger"
          >
            <div className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-medium" style={{ color: 'var(--color-text)' }}>
                  Clear order history
                </p>
                <p className="mt-1 max-w-xl text-xs leading-5" style={{ color: 'var(--color-text-soft)' }}>
                  Permanently deletes all logged orders. Products and promotions are not affected.
                </p>
                {clearingOrders && (
                  <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-red-600">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Order history cleared.
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={handleClearOrders}
                className="flex w-full shrink-0 items-center justify-center gap-1.5 rounded-md border border-red-300 px-3 py-2 text-xs font-medium text-red-600 transition-colors hover:bg-red-50 sm:w-auto"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Clear orders
              </button>
            </div>
          </SettingsSection>
        </div>

        <div className="space-y-5">
          <SettingsSection icon={Bell} title="Notifications" description="Choose which events should notify administrators.">
            <SettingToggle
              label="New order alerts"
              description="Get notified whenever a new order is received."
              enabled={notificationSettings.newOrderAlerts}
              onToggle={() => toggleNotificationSetting('newOrderAlerts')}
            />

            <SettingToggle
              label="Low stock alerts"
              description="Get notified when products reach low stock levels."
              enabled={notificationSettings.lowStockAlerts}
              onToggle={() => toggleNotificationSetting('lowStockAlerts')}
            />

            <SettingToggle
              label="Customer messages"
              description="Get notified when customers send a message."
              enabled={notificationSettings.customerMessages}
              onToggle={() => toggleNotificationSetting('customerMessages')}
            />
          </SettingsSection>

          <SettingsSection icon={MessageCircle} title="WhatsApp Orders" description="Manage customer communication through WhatsApp.">
            <div className="p-5">
              <div className="rounded-lg border border-gray-200 p-4">
                <p className="text-xs font-semibold" style={{ color: 'var(--color-text-soft)' }}>
                  Connected WhatsApp number
                </p>

                <p className="mt-1 break-all text-sm font-semibold" style={{ color: 'var(--color-text)' }}>
                  {form.whatsappNumber || 'Not configured'}
                </p>

                <p className="mt-1.5 text-xs leading-5" style={{ color: 'var(--color-text-soft)' }}>
                  Customers can use this number to communicate about their orders.
                </p>
              </div>
            </div>

            <SettingToggle
              label="WhatsApp ordering"
              description="Allow customers to submit orders through WhatsApp."
              enabled={whatsappEnabled}
              onToggle={() => setWhatsappEnabled((v) => !v)}
            />
          </SettingsSection>

          <SettingsSection icon={Shield} title="Security" description="Manage administrator account security.">
            <div className="p-5">
              <div className="flex flex-col gap-3 rounded-lg border border-gray-200 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-medium" style={{ color: 'var(--color-text)' }}>
                    Administrator password
                  </p>

                  <p className="mt-1 text-xs leading-5" style={{ color: 'var(--color-text-soft)' }}>
                    Change the password used to access the admin panel.
                  </p>

                  {passwordUpdated && (
                    <p className="mt-2 flex items-center gap-1.5 text-xs font-medium" style={{ color: 'var(--color-signal)' }}>
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Password updated.
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setPasswordModalOpen(true)}
                  className="w-full shrink-0 rounded-md border border-gray-300 px-3 py-2 text-xs font-medium transition-colors hover:bg-gray-50 sm:w-auto"
                  style={{ color: 'var(--color-text)' }}
                >
                  Change password
                </button>
              </div>
            </div>

            <div className="border-t border-gray-200 px-5 py-4">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-medium" style={{ color: 'var(--color-text)' }}>
                    Current session
                  </p>

                  <p className="mt-0.5 text-xs" style={{ color: 'var(--color-text-soft)' }}>
                    Your administrator session is currently active.
                  </p>
                </div>

                <span className="flex shrink-0 items-center gap-1.5 text-xs font-medium" style={{ color: 'var(--color-signal)' }}>
                  <span className="h-2 w-2 rounded-full bg-current" />
                  Active
                </span>
              </div>
            </div>
          </SettingsSection>

          <SettingsSection icon={Settings} title="System Information" description="General configuration used by the admin system.">
            <SettingRow label="Currency" value="KES" />
            <SettingRow label="Timezone" value="Africa/Nairobi" />
            <SettingRow label="Environment" value="Production" />
            <SettingRow label="Configuration" value="Local" />
          </SettingsSection>
        </div>
      </div>

      {passwordModalOpen && (
        <ChangePasswordModal onClose={() => setPasswordModalOpen(false)} onSaved={handlePasswordSaved} />
      )}
    </div>
  )
}