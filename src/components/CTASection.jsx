import { SITE, waLink } from '../config'
import { WhatsAppIcon } from './Icons'

export default function CTASection() {
  return (
    <section style={{ backgroundColor: 'var(--color-ink)' }}>
      <div className="mx-auto flex max-w-6xl flex-col items-start gap-6 px-5 py-16 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-semibold" style={{ color: 'var(--color-text-inverse)' }}>
            Seen something you like?
          </h2>
          <p className="mt-2 text-sm" style={{ color: 'var(--color-text-inverse-soft)' }}>
            Send us the product name on WhatsApp and we'll confirm stock and price in minutes.
          </p>
        </div>
        <a
          href={waLink(`Hi ${SITE.name}, I'd like to place an order.`)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex shrink-0 items-center gap-2 rounded-full px-6 py-3 text-sm font-medium text-white transition-transform hover:scale-[1.02]"
          style={{ backgroundColor: 'var(--color-order)' }}
        >
          <WhatsAppIcon className="h-4 w-4" />
          Order on WhatsApp
        </a>
      </div>
    </section>
  )
}
