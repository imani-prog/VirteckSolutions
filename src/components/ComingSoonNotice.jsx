// src/components/ComingSoonNotice.jsx
import { useEffect, useState } from 'react'
import { Sparkles } from 'lucide-react'

const STORAGE_KEY = 'virteck-order-notice-dismissed'

/**
 * A heads-up shown once per browser session on pages that list products,
 * explaining that ordering is currently WhatsApp-only while online
 * checkout/cart/payments are being built.
 *
 * Uses sessionStorage (not localStorage) so it reappears on the next visit,
 * and a single shared key so dismissing it on one page (e.g. Shop) also
 * hides it on any other page that renders this component (e.g. Deals) —
 * it should read as one site-wide notice, not a per-page one.
 */
export default function ComingSoonNotice() {
  const [dismissed, setDismissed] = useState(true) // default hidden until we check storage, avoids a flash

  useEffect(() => {
    try {
      setDismissed(sessionStorage.getItem(STORAGE_KEY) === 'true')
    } catch {
      setDismissed(false) // if storage is unavailable, just show it
    }
  }, [])

  const handleDismiss = () => {
    setDismissed(true)
    try {
      sessionStorage.setItem(STORAGE_KEY, 'true')
    } catch {
      // ignore — worst case it shows again on the next page
    }
  }

  if (dismissed) return null

  return (
    <div className="mx-auto mb-8 mt-6 max-w-6xl px-5" role="status">
      <div
        className="flex flex-col gap-3 rounded-xl border-l-4 p-4 sm:flex-row sm:items-center"
        style={{
          borderColor: 'var(--color-signal)',
          backgroundColor: 'var(--color-paper)',
          borderTopColor: 'var(--color-line-soft)',
          borderRightColor: 'var(--color-line-soft)',
          borderBottomColor: 'var(--color-line-soft)',
          borderTopWidth: '1px',
          borderRightWidth: '1px',
          borderBottomWidth: '1px',
        }}
      >
        <span
          className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full"
          style={{ backgroundColor: 'var(--color-paper-raised)', color: 'var(--color-signal)' }}
        >
          <Sparkles className="h-4 w-4" />
        </span>

        <p className="flex-1 text-sm leading-relaxed" style={{ color: 'var(--color-text)' }}>
          We're working hard to bring you a more personalised experience on this site — including
          online ordering, a shopping cart, and secure card/M-Pesa payments right here.{' '}
          <span style={{ color: 'var(--color-text-soft)' }}>
            For now, you can place your order directly through WhatsApp on any item below.
          </span>{' '}
          Thank you!
        </p>

        <button
          type="button"
          onClick={handleDismiss}
          className="shrink-0 self-start rounded-full px-5 py-2 text-sm font-medium text-white transition-transform hover:scale-[1.02] sm:self-center"
          style={{ backgroundColor: 'var(--color-signal)' }}
        >
          OK
        </button>
      </div>
    </div>
  )
}