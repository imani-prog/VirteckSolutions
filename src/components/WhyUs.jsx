import { ShieldIcon, TruckIcon, ChatIcon, WalletIcon } from './Icons'

const points = [
  { Icon: ShieldIcon, title: 'Genuine, warrantied stock', body: 'Every unit is sourced from authorised suppliers and carries a warranty.' },
  { Icon: TruckIcon, title: 'Nairobi-wide delivery', body: 'Same-day within the CBD, 24–48hrs across greater Nairobi.' },
  { Icon: ChatIcon, title: 'A real person on WhatsApp', body: 'No bots, no tickets — you chat directly with the team handling your order.' },
  { Icon: WalletIcon, title: 'Pay your way', body: 'M-Pesa on delivery, bank transfer, or cash — confirmed over WhatsApp.' },
]

export default function WhyUs() {
  return (
    <section id="why" className="border-y bg-white" style={{ borderColor: 'var(--color-line-soft)' }}>
      <div className="mx-auto max-w-6xl px-5 py-14">
        <h2 className="font-display text-xl font-semibold" style={{ color: 'var(--color-text)' }}>
          Why buy from Verteck
        </h2>
        <div className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {points.map(({ Icon, title, body }) => (
            <div key={title} className="border-t pt-4" style={{ borderColor: 'var(--color-line-soft)' }}>
              <Icon className="h-6 w-6" style={{ color: 'var(--color-signal)' }} />
              <h3 className="mt-3 text-sm font-medium" style={{ color: 'var(--color-text)' }}>{title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed" style={{ color: 'var(--color-text-soft)' }}>{body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
