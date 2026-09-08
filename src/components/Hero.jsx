import { SITE, waLink } from '../config'
import HeroImage from '../assets/Laptops.jpg'
import { WhatsAppIcon, LaptopIcon, PhoneIcon, HeadphonesIcon } from './Icons'

const snapshot = [
  { Icon: LaptopIcon, name: 'HP EliteBook 840 G6', spec: '16GB / 512GB SSD', price: 'Ksh 62,000' },
  { Icon: PhoneIcon, name: 'Galaxy A55 5G', spec: '256GB, 5G', price: 'Ksh 42,000' },
  { Icon: HeadphonesIcon, name: 'Soundcore P40i', spec: 'ANC earbuds', price: 'Ksh 5,500' },
]

export default function Hero() {
  return (
    <section
      id="top"
      className="border-b bg-cover bg-center"
      style={{
        backgroundImage: ` url(${HeroImage})`,
        borderColor: 'var(--color-line)',
      }}
    >
      <div className="mx-auto grid max-w-6xl gap-12 px-5 py-16 md:grid-cols-[1.1fr_0.9fr] md:py-24">
        <div className="flex flex-col justify-center">
          <h1
            className="font-display text-4xl font-semibold leading-[1.08] tracking-tight sm:text-5xl"
            style={{ color: 'var(--color-text-inverse)' }}
          >
            Order genuine electronics without the checkout.
          </h1>
          <p className="mt-5 max-w-md text-base leading-relaxed" style={{ color: 'var(--color-text-inverse-soft)' }}>
            Browse laptops, phones and gadgets, then send the order straight to us on WhatsApp.
            No accounts, no carts — just a message and we take it from there.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <a
              href={waLink(`Hi ${SITE.name}, I'd like to place an order.`)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-medium text-white transition-transform hover:scale-[1.02]"
              style={{ backgroundColor: 'var(--color-order)' }}
            >
              <WhatsAppIcon className="h-4 w-4" />
              Order on WhatsApp
            </a>
            <a
              href="#shop"
              className="inline-flex items-center gap-2 rounded-full border px-6 py-3 text-sm font-medium transition-colors"
              style={{ borderColor: 'var(--color-line)', color: 'var(--color-text-inverse)' }}
            >
              Browse the catalog
            </a>
          </div>

          <div className="mt-10 flex flex-wrap gap-x-8 gap-y-3 border-t pt-6" style={{ borderColor: 'var(--color-line)' }}>
            {[
              ['48hr', 'Nairobi delivery'],
              ['100%', 'Genuine products'],
              ['1–12mo', 'Warranty on stock'],
            ].map(([stat, label]) => (
              <div key={label}>
                <p className="font-display text-lg font-semibold" style={{ color: 'var(--color-text-inverse)' }}>{stat}</p>
                <p className="spec-tag" style={{ color: 'var(--color-text-inverse-soft)' }}>{label}</p>
              </div>
            ))}
          </div>
        </div>

        <div
          className="rounded-2xl border p-1"
          style={{ borderColor: 'var(--color-line)', backgroundColor: 'var(--color-panel)' }}
        >
          <div className="flex items-center justify-between border-b px-4 py-3" style={{ borderColor: 'var(--color-line)' }}>
            <span className="spec-tag" style={{ color: 'var(--color-text-inverse-soft)' }}>In stock today</span>
            <span className="flex items-center gap-1.5 text-xs" style={{ color: 'var(--color-order)' }}>
              <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: 'var(--color-order)' }} />
              Nairobi warehouse
            </span>
          </div>
          <ul>
            {snapshot.map(({ Icon, name, spec, price }, i) => (
              <li
                key={name}
                className={`flex items-center gap-4 px-4 py-4 ${i !== snapshot.length - 1 ? 'border-b' : ''}`}
                style={{ borderColor: 'var(--color-line)' }}
              >
                <span
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border"
                  style={{ borderColor: 'var(--color-line)', color: 'var(--color-signal)' }}
                >
                  <Icon className="h-5 w-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium" style={{ color: 'var(--color-text-inverse)' }}>{name}</p>
                  <p className="spec-tag truncate" style={{ color: 'var(--color-text-inverse-soft)' }}>{spec}</p>
                </div>
                <p className="font-display text-sm font-semibold whitespace-nowrap" style={{ color: 'var(--color-text-inverse)' }}>{price}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
